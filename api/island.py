"""Placement rules and virtual inventory for the personal Savings Island."""
import unicodedata
from fastapi import HTTPException

# Coordinates are anchors on the ground in the island's 1120 × 610 view.
# Keep plot IDs stable. The ordering below also prioritizes old plots when upgrading.
PLOTS = [
    ('West grove', 294, 285, .72, 'palm pine flowers lantern'),
    ('Cottage hill', 458, 251, .93, 'cottage gazebo bench flowers study'),
    ('High meadow', 602, 238, .75, 'pine windmill palm bench flowers'),
    ('Rocky headland', 751, 262, .85, 'lighthouse pine bench lantern flowers'),
    ('West beach', 264, 357, .68, 'palm lantern flowers'),
    ('Water garden', 390, 357, .78, 'pond fountain flowers'),
    ('East lawn', 747, 362, .65, 'swing gazebo flowers bench festival study'),
    ('East grove', 842, 364, .55, 'palm pine flowers lantern'),
    ('Picnic lawn', 346, 425, .74, 'picnic bench flowers study'),
    ('South border', 457, 471, .73, 'flowers lantern bench'),
    ('Sandy verge', 578, 477, .70, 'flowers lantern'),
    ('Waterfall lookout', 710, 448, .76, 'bench picnic flowers study'),
    ('Pond border', 328, 351, .59, 'flowers lantern'),
    ('Hill garden', 664, 248, .55, 'flowers lantern'),
    ('Pier entrance', 263, 405, .60, 'lantern flowers'),
    ('East path', 792, 412, .64, 'flowers lantern'),
]
# Reserve a view corridor for the lighthouse, cottage and Money Pet, including
# the full movement range of its ears and tail. Extents include roof overhang.
WIDTHS = {'cottage': 95, 'lighthouse': 40, 'pine': 63, 'palm': 101, 'swing': 123,
          'picnic': 62, 'bench': 55, 'flowers': 51, 'lantern': 27, 'festival': 56,
          'study': 63, 'pond': 64, 'fountain': 64, 'gazebo': 82, 'windmill': 72}
HEIGHTS = {'cottage': 166, 'lighthouse': 217, 'pine': 128, 'palm': 145, 'swing': 132,
           'picnic': 50, 'bench': 55, 'flowers': 55, 'lantern': 95, 'festival': 93,
           'study': 82, 'pond': 36, 'fountain': 104, 'gazebo': 129, 'windmill': 171}
OUTFITS = {'plain': 0, 'scarf': 0, 'sun': 40, 'sailor': 70, 'bloom': 30, 'winter': 60}
DEFAULT_PET = {'name': 'Mango', 'avatar': 'Ginger', 'outfit': 'scarf', 'visible': False,
               'owned': ['plain', 'scarf'], 'resting': False, 'played': False, 'dressed': False}
SCENERY = {'period': 'Day', 'auto': False, 'season': 'Summer', 'reduce': False}


def bounds(slot, item):
    _, x, y, scale, _ = PLOTS[slot]
    w = WIDTHS[item] * scale
    return (x - w, y - HEIGHTS[item] * scale, x + w, y + 13 * scale)


def fits(placements, slot, item):
    if item not in PLOTS[slot][4].split():
        return False
    left, top, right, bottom = bounds(slot, item)
    for key, other in placements.items():
        if key == str(slot):
            continue
        x1, y1, x2, y2 = bounds(int(key), other)
        # Ground clearance is always required. Tall foliage also needs crown room.
        if min(right, x2) > max(left, x1) and min(bottom, y2) > max(top, y1):
            return False
    return True


def layout(placements):
    return [{'name': name, 'x': x, 'y': y, 'scale': scale,
             'allowed': [item for item in choices.split() if fits(placements, index, item)]}
            for index, (name, x, y, scale, choices) in enumerate(PLOTS)]


def upgrade(progress):
    # Previously all nine plots accepted anything. Preserve valid positions first,
    # then rehome only incompatible items. Inventory already includes placed copies.
    if progress.get('layout_version') != 3:
        saved = progress['placements']
        new, displaced = {}, []
        for key in sorted(saved, key=int):
            item = saved[key]
            if 0 <= int(key) < len(PLOTS) and fits(new, int(key), item):
                new[key] = item
            else:
                displaced.append(item)
        for item in displaced:
            for i in range(len(PLOTS)):
                if str(i) not in new and fits(new, i, item):
                    new[str(i)] = item
                    break
        progress.update(placements=new, layout_version=3)
    progress.setdefault('pet', {**DEFAULT_PET, 'owned': list(DEFAULT_PET['owned'])})
    progress.setdefault('scenery', SCENERY.copy())
    return progress


def pet_action(progress, payload, rewards):
    pet = progress['pet']
    if payload.action == 'pet_profile':
        name = (payload.name or '').strip()
        if not name or any(unicodedata.category(c) in ('Cc','Cs','Zl','Zp') for c in name):
            raise HTTPException(422, 'Give your pet a short, single-line name.')
        if payload.avatar is None:
            raise HTTPException(422, 'Choose a coat for your pet.')
        pet.update(name=name, avatar=payload.avatar, visible=True, resting=False)
        return
    if payload.action == 'hide_pet':
        pet['visible'] = False
        return
    if not pet['visible']:
        raise HTTPException(422, 'Invite your pet first.')
    if payload.action == 'wear':
        if payload.item not in OUTFITS:
            raise HTTPException(422, 'Choose a pet outfit.')
        if payload.item not in pet['owned']:
            cost = OUTFITS[payload.item]
            if not rewards:
                raise HTTPException(403, 'Virtual rewards are unavailable.')
            if progress['coins'] < cost:
                raise HTTPException(422, 'You need more virtual coins.')
            progress['coins'] -= cost
            pet['owned'].append(payload.item)
        pet.update(outfit=payload.item, dressed=True)
    elif payload.action == 'play':
        pet['played'] = True
    pet['resting'] = payload.action == 'nap'

