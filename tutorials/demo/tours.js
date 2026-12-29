import {Gamepad2, TreePalm,PawPrint,Route,ShoppingBasket,Sparkles,CalendarDays,Radio,MapPinned,Landmark} from 'lucide-react'
const hub='/mini-games', island=hub+'?game=island', path=hub+'?game=life', price=hub+'?game=guess', debt='/debt-management'
export const tours=[
 ['games','Mini games',Gamepad2,'Choose a game and manage your progress.',hub,[
 ['.g-toolbar','Your own play space','Try money decisions with fictional examples. Your game choices never change your wallets. This bar shows your virtual coins, level and badges.'],
 ['.g-scene.path','Try a six-month story','Open Life Path to try a job, pay bills and save toward a goal. A saved story shows Continue story here.'],
 ['.g-scene.guess','Take the daily quiz','Price Guess gives you three questions. Open Practice packs below for another round without changing your daily result.'],
 ['.g-scene.island','Visit Savings Island','Use virtual coins to decorate your island. Tap Visit island to meet your pet and check the next unlock.'],
 ['[aria-label="Game settings"]','Choose what appears','Open Game settings to hide individual games or pause them all. Your progress stays saved.']
 ]],
 ['island','Savings Island',TreePalm,'Earn coins and decorate your island.',island,[
 ['.p3-card.top-tools','Grow your island','This is your personal island. Coins buy decorations. XP raises your level and opens new items. Check the bar to see how close you are.'],
 ['.p3-frame','Change the scenery','Use the time and season buttons to change the light and plants. Expand the view to see the shore up close.'],
 ['.p3-tabs','Earn virtual coins','Open Daily habits. Choose an activity you already planned to do, complete it and return to claim the reward.'],
 ['.p3-item','Find a spot that fits','Open Island shop and choose an item you own or can afford. Pick a highlighted spot and confirm. You can move decorations later.'],
 ['.p3-profile','Meet your pet','Tap the pet’s name to change its look. If you’re new, tap Meet your pet first. Taking a break costs nothing.']
 ]],
 ['pet','Money Pet',PawPrint,'Meet, dress and play with your companion.',island,[
 ['.p3-frame','Meet Mango','Your Money Pet lives on Savings Island. Tap the fox to say hello. All the controls work without spending real money.'],
 ['.p3-profile','Choose a name and coat','Tap the profile, choose a coat and give your pet a name. Save changes when you like the preview.'],
 ['.p3-activities','Play or rest','Wave, play catch or put your pet down for a nap. Tap Wake when you want to play again.'],
 ['.p3-activities button:last-of-type','Try an outfit','Tap Dress up to preview outfits. Check the coin price before choosing one. You can wear outfits you own again for free.']
 ]],
 ['life','Life Path',Route,'Try six months of money decisions.',path,[
 ['.g-scene.path.feature','Try a different life','See how everyday choices affect your savings over six fictional months. You can come back to a story at any time.'],
 ['.g-panel','Pick your job','Compare the pay and when it changes. Choose a job you’d like to try.'],
 ['.g-grid > .g-panel','Set a goal','Choose what you’re saving for, check your starting cash and tap Begin month 1. We’ll use the first job and goal here.'],
 ['.g-panel:has(.g-steps) .g-pick','Make a choice','A shared flat costs less each month. Choose a place and check the cash left before moving on.','begin'],
 ['.g-box:has(#move)','Put some money aside','Choose an amount or type your own. Continue through six months, then compare your savings with your goal. Replay to try another plan.','decision']
 ]],
 ['price','Price Guess',ShoppingBasket,'Practise everyday shopping maths.',price,[
 ['.g-scene.guess.feature','Test your shopping maths','Each daily pack has three questions. Use the sample prices to work out the answer.'],
 ['.g-panel:has(.g-help)','Read the price list','Check quantities and offers first. These prices are fictional. Tap the information button to check the date and source.'],
 ['.g-panel:has(.g-option)','Pick a total','Tap one amount, then Check answer. We’ll try the first option so you can see how the feedback works.'],
 ['.g-panel .g-box[role=status]','See the calculation','The explanation shows how to work it out. Continue to see your score after three questions. Practice packs let you play again.','answer']
 ]],
 ['wrapped','Money Wrapped',Sparkles,'Review your month or year in one recap.','/money-wrapped',[
 ['.explore-controls','Choose a month or year','Money Wrapped summarises your personal records. Switch between Monthly and Yearly, then pick the period to review.'],
 ['.explore-metrics','Read your totals','Compare money in with what you spent. Net is the difference for the selected period.'],
 ['.explore-card:has(.explore-category)','Spot your biggest costs','Start with the largest category. Scroll down to see how your budgets and savings goals went.'],
 ['text:Share your recap','Preview before sharing','Share your recap opens a preview first. You choose which details leave the app.'],
 ['.wrapped-share','Keep amounts private','Amounts and category names are off by default. Check the preview before you choose Save or share image.','wrap']
 ]],
 ['events','Seasonal Events',CalendarDays,'Join a challenge and collect its reward.','/seasonal-events',[
 ['.event-heading','Find an active event','Seasonal Events are optional challenges. Check the start and end dates in Kuwait time before joining.'],
 ['.event-reward','Check what you can earn','Read the activity above the reward. Coins, XP and decorations are for your island only.'],
 ['.event-card .primary','Join when you’re ready','Tap Join event to take part. In this example we’ll join and complete the sample budget review.'],
 ['.event-card .primary','Claim your reward','Use Open activity to do the task. Come back and tap Claim reward once it’s ready. Check the event deadline.','join'],
 ['.event-card .mini-complete','Check the result','Reward claimed means you’re done. Look for the decoration in your island shop. You can claim each reward once.','claim']
 ]],
 ['hours','After Hours',Radio,'Explore Miami and personalise a station.','/after-hours',[
 ['#title','A different way to review money','Each Miami district leads to a different part of Budgetly. Start with the station name and its suggested action.'],
 ['.channels','Change districts','Pick another frequency. For example, Little Havana takes you to Transactions. We’ll tune there now.'],
 ['#action','Open the matching screen','Tap Review transactions to see your records. The district simply gives you a shortcut.','tune'],
 ['.player','Choose what plays','Use Play to listen, or tap Now playing to select your own audio. The volume slider controls the station. This preview is silent.','tune'],
 ['#custom','Make it yours','Open Customize to edit station messages, set motion preferences or choose your audio. Preview your changes, then save them on this device.','tune']
 ]],
 ['map','Spending Map',MapPinned,'Find transactions by category and day.','/spending-map',[
 ['.atlas-scope','Check the space and month','The map shows this month’s transactions in the selected space. Each pin represents a category, not the shop’s location.'],
 ['.atlas-zoom','Explore the island','Drag to move. Pinch or use + and − to zoom. The middle button fits the whole map back on screen.'],
 ['.atlas-category-picker','Find a category','Tap a pin or choose a category from this list. Let’s open Groceries to see where the money went.'],
 ['.atlas-popup','Read one day at a time','Scroll inside the popup to see dates, wallets and amounts. Close it with × when you want to pick another category.','pin']
 ]],
 ['debt','Debt Management',Landmark,'Track loans, money lent and repayments.',debt,[
 ['.debt-balances','Which way does the money go?','Tap I owe to see debts you need to repay. Owed to me lists the money you lent to others.'],
 ['.debt-next','Check the next payment','This shows the next amount and due date for the selected side. Open a debt below to see all its instalments.'],
 ['.transaction-fab','Use the + button','Tap + to add a new debt or record a payment. We’ll open it with a sample car loan.'],
 ['.modal .debt-list','Add a debt or record a payment','Choose Add debt for a new loan. For a loan you’ve already added, choose Record payment and pick the loan.','entry'],
 ['.modal form','Match the right month','Enter the amount and the date you paid. Choose the instalment month it covers. If you pay extra, check the revised amounts before saving.','payment'],
 ['.debt-schedule-control','See what’s due','Open Repayment schedule and choose a month. Select an instalment to review its due date and payments.','schedule'],
 ['.debt-history-tools','Check what you paid','In Payment history, switch between the actual payment date and the month it covered. Paying early can put them in different months.','history'],
 ['.debt-list.debt-narrow','Find the other tools','Under More, set debt reminders, try an extra payment in the calculator or manage who can access a shared debt space.','more']
 ]]
].map(([key,name,Icon,summary,url,steps])=>({key,name,Icon,summary,url,steps}))

