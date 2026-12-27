export const money = (n) => 'KWD ' + n.toLocaleString('en-US')
export const price = (n) => 'KWD ' + (n / 1000).toFixed(3)
export const jobs = [
  ['Studio designer', 620, 'A regular salary from your very first month.'],
  ['Freelance illustrator', 720, 'Variable projects. Your second month brings in 360 KWD.'],
  ['Trainee developer', 520, 'Finish training to earn 760 KWD from month four.'],
]
export const goals = [
  ['Rainy day fund', 500],
  ['Move into a studio', 750],
  ['Take a summer trip', 900],
]
export const months = ['Move in', 'Obligations', 'Career', 'Emergency', 'Plans', 'The finish']
export const cashStart = 250
export function run(path) {
  let cash = cashStart,
    fund = 0,
    rent = 0,
    bill = 0,
    raise = 0,
    care = 0
  const history = []
  for (let i = 0; i <= path.steps.length && i < 6; i++) {
    const salary = [620, i === 1 ? 360 : 720, i >= 3 ? 760 : 520][path.job] + raise
    const base = 180 + rent + bill + care
    const question = [
      [
        'A place by the coast',
        'Your first paycheck is here. Where will you live?',
        ['Share a flat', 'A longer ride to work.', -190, '190 / month'],
        ['Rent a studio', 'Privacy and a short walk to work.', -300, '300 / month'],
      ],
      [
        'A promise to keep',
        'You owe 240 KWD for your laptop. There’s no interest. How will you cover it?',
        ['Pay in full', 'One payment, then it’s settled.', -240, '240 once'],
        ['Split the cost', 'Four payments, including this one.', -60, '60 × 4 months'],
      ],
      [
        'An opening at the studio',
        'A new role requires a short course. You can also take a one-off project.',
        ['Take the course', 'Earn 100 more each month from next month.', -180, '180 once'],
        ['Take the project', 'Spend the weekend on a client brief.', 110, '+110 once'],
        ['Keep the weekend', 'Rest up and keep your current work.', 0, 'No change'],
      ],
      [
        'A cracked phone screen',
        path.job === 1
          ? 'You need your phone to talk to clients. Can your buffer cover a replacement?'
          : 'Your phone breaks on your way to work. How do you get connected again?',
        ['Repair the screen', 'Keep your phone and its current plan.', -125, '125 once'],
        ['Get a replacement', 'Pay 70 now and 45 in each of the next two months.', -70, '160 total'],
      ],
      [
        'A weekend away',
        rent === 300
          ? 'Your friends are heading to the coast. You could also host everyone at your studio.'
          : 'A long weekend is coming. Decide what to do with friends.',
        ['Join the trip', 'Two nights away, including travel.', -190, '190 once'],
        [
          rent === 300 ? 'Host a dinner' : 'Plan a beach picnic',
          'Spend one evening with friends.',
          -35,
          '35 once',
        ],
        ['Go for a walk', 'Catch the sunset together.', 0, 'Free'],
      ],
      [
        'The last paycheck',
        'An old camera is gathering dust. What would you like to do with it?',
        ['Sell it', 'A neighbour has made an offer.', 130, '+130 once'],
        ['Keep it', 'Save it for your next adventure.', 0, 'No change'],
        ['Fix the lens', 'Get it ready for the weekend.', -50, '50 once'],
      ],
    ][i]
    const before = cash + salary - base
    const step = path.steps[i]
    if (!step) return { cash, fund, history, question, before, base, salary, rent, bill, care, i }
    const [, , impact] = question[step.pick + 2]
    cash = before + impact - step.transfer
    fund += step.transfer
    history.push({
      title: question[0],
      label: question[step.pick + 2][0],
      cash,
      fund,
      base,
      salary,
      impact,
      transfer: step.transfer,
      bill,
      rent,
      care,
    })
    if (i === 0) rent = -impact
    if (i === 1) bill = step.pick ? 60 : 0
    if (i === 2 && step.pick === 0) raise = 100
    if (i === 3 && step.pick === 1) care = 45
    if (i === 4) bill = 0
  }
  return { cash, fund, history, i: 6 }
}
// Prices use integer fils. Only the fictional shelf below is used.
export const packs = [
  [
    'Market morning',
    'Basket totals',
    [
      [
        'Breakfast for two',
        'Add up the market basket.',
        [
          ['Flatbread', 250, 2],
          ['Eggs · 6 pack', 750, 1],
          ['Orange juice', 650, 1],
        ],
        [1650, 1900, 2150],
        1900,
        'Two flatbreads cost 500 fils. Add the eggs and juice for a total of 1,900 fils.',
      ],
      [
        'Fruit by weight',
        'What does 1.5 kg of apples cost?',
        [['Apples · per kg', 800, 1.5]],
        [1200, 800, 1500],
        1200,
        'Half a kilo costs 400 fils. Add it to the price of one kilo.',
      ],
      [
        'One offer, two bags',
        'What will you pay for 3 bags?',
        [
          ['Coffee · per bag', 1250, 3],
          ['Discount on the third bag', -500, 1],
        ],
        [3750, 2500, 3250],
        3250,
        'The discount only applies once. Three bags cost 3.750 KWD before the discount.',
      ],
    ],
  ],
  [
    'On the move',
    'Getting around',
    [
      [
        'Commute card',
        'Which total covers 10 rides?',
        [['Bus ride', 350, 10]],
        [3500, 3000, 3850],
        3500,
        'Multiply the fare by the number of rides. A return trip counts as two rides.',
      ],
      [
        'Day pass',
        'How much less does a day pass cost than four tickets?',
        [
          ['One ticket', 600, 4],
          ['Day pass', 1800, 1],
        ],
        [400, 600, 1200],
        600,
        'Four rides cost 2.400 KWD. Subtract 1.800 for the pass.',
      ],
      [
        'Sharing a taxi',
        'You and two friends split this fare equally. What is your share?',
        [
          ['Fare', 4200, 1],
          ['Booking fee', 300, 1],
        ],
        [2250, 1400, 1500],
        1500,
        'Add the fee before dividing the total by three people.',
      ],
    ],
  ],
  [
    'Around the house',
    'Unit prices',
    [
      [
        'Laundry day',
        'What does one wash cost?',
        [['Detergent · 30 washes', 2400, 1]],
        [80, 800, 120],
        80,
        'Divide 2,400 fils by 30 washes to find the cost of one wash.',
      ],
      [
        'A refill',
        'What is the price per litre of the refill?',
        [['Refill · 2 litres', 1700, 1]],
        [1700, 850, 950],
        850,
        'Two litres cost 1.700 KWD, so each litre costs 850 fils.',
      ],
      [
        'New towels',
        'How much for two sets after the offer?',
        [
          ['Towel set', 3000, 2],
          ['25% off both sets', null, 1],
        ],
        [4500, 5250, 3000],
        4500,
        'A quarter of 6 KWD is 1.500. Subtract it once from the total.',
      ],
    ],
  ],
  [
    'Café stop',
    'Small purchases',
    [
      [
        'A morning order',
        'What will your receipt show?',
        [
          ['Tea', 350, 2],
          ['Cheese pastry', 650, 1],
        ],
        [1000, 1350, 1650],
        1350,
        'Two teas cost 700 fils. The pastry adds 650 fils.',
      ],
      [
        'Bring your own cup',
        'How much for five coffees after the cup discount?',
        [
          ['Coffee', 1000, 5],
          ['Discount per cup', -100, 5],
        ],
        [4900, 4000, 4500],
        4500,
        'Each coffee costs 900 fils, so five cost 4.500 KWD.',
      ],
      [
        'Meet a friend',
        'You pay for two sandwiches and one juice. What is the total?',
        [
          ['Sandwich', 1150, 2],
          ['Juice', 450, 1],
        ],
        [2750, 1600, 3200],
        2750,
        'Two sandwiches are 2.300 KWD. Add one juice for 450 fils.',
      ],
    ],
  ],
]
export const stamp = (key) =>
  new Date(key + 'T00:00:00Z').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
export const score = (q) =>
  q.answers.filter((v, i) => packs[q.pack][2][i][3][v] === packs[q.pack][2][i][4]).length
