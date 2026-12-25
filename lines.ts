const gentle = {
  high: "went for the deluxe edition.|included the gift wrapping.|must have added express delivery.|is buying the whole shelf.|factored in a very generous tip.|sees investment potential.|included a lifetime supply.|is already planning the upgrade.|added a little wiggle room.|can take the change home.",
  low: "found the bargain bin.|is waiting for a sale.|knows a guy.|brought coupons.|is working on a group discount.|has a nose for a bargain.|started the negotiations early.|wants the floor model.|is shopping secondhand.|is holding out for clearance.",
  exact:
    "nailed it to the cent!|has the receipt!|found the magic number!|hit the bullseye!|just balanced the books!|makes this look easy!|has perfect price vision!|gets the golden register!|left zero change!|just stunned the checkout line!",
  close:
    "was a whisker away.|almost got it on the nose.|is right in the neighborhood.|can do the shopping next week.|has a sharp eye for value.|nearly broke the register.|deserves a round of applause.|is hot on the money trail.|was within touching distance.|made every digit count.",
  all: "wins a very wild round.|is the closest on this planet.|survived the sticker shock.|led a bold expedition.|found the least unlikely answer.|takes a surprise victory.|came closest in a photo finish from afar.|rescued the shopping team.|wins the long shot prize.|made the best of a tough one.",
};
const roast = {
  high: "is shopping exclusively at airports.|just bought the factory.|is the reason prices keep going up.|has never seen a discount.|included a private jet.|must be paying in monopoly money.|added a zero for good luck.|is a salesperson’s dream.|is tipping the entire town.|just funded someone’s retirement.",
  low: "apparently lives in 1973.|would haggle with a vending machine.|thinks everything is a yard sale.|brought a coupon from 1986.|expects a family discount from strangers.|is paying with pocket lint.|just offended the cashier.|needs a time machine at checkout.|is still clipping expired coupons.|is banned from the auction house.",
  exact:
    "has some explaining to do.|is suspiciously well informed.|may own the store.|is clearly reading the receipt.|can stop pretending that was luck.|has a secret career in accounting.|just made everyone else look bad.|must have built this thing.|can hear the barcode talking.|probably knows the cashier.",
  close:
    "almost deserves a real job doing this.|has been studying receipts instead of sleeping.|knows a worrying amount about shopping.|is auditioning for a cashier job.|should start charging for guesses.|is probably running the black market.|nearly caused a family investigation.|is one sale away from greatness.|clearly spends too much time shopping.|can retire from guessing now.",
  all: "was the least wrong. Barely.|won by being slightly less confused.|is captain of a sinking ship.|won a race in the wrong direction.|gets the world’s smallest parade.|is the best of a bad bunch.|is still miles from checkout.|wins despite all evidence to the contrary.|should keep the day job.|wins. Nobody gets the credit card.",
};
export function lines(k: keyof typeof gentle, name: string, spicy: boolean) {
  const list = (spicy ? roast : gentle)[k].split("|");
  return name + " " + list[Math.floor(Math.random() * list.length)];
}
