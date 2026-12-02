/*
 * The blog's posts. Written as general articles about Bangladeshi producers: no invented names, quotes
 * or figures. Photographs are licensed from Wikimedia Commons and credited under each picture and on
 * /credits. To add a post, add an object at the top of POSTS (newest first) and its photo in
 * public/images/blog/.
 */

export type BlogPhoto = { src: string; alt: string; credit: string; licence: string; licenceUrl: string; source: string };

export type BlogBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "image"; photo: BlogPhoto; caption: string };

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  /** ISO date, YYYY-MM-DD */
  date: string;
  photo: BlogPhoto;
  body: BlogBlock[];
};

const CC_BY_4 = "https://creativecommons.org/licenses/by/4.0/";
const CC_BY_SA_4 = "https://creativecommons.org/licenses/by-sa/4.0/";
const CC0 = "https://creativecommons.org/publicdomain/zero/1.0/";

export const PHOTOS = {
  paddyBundles: {
    src: "/images/blog/paddy-bundles.jpg",
    alt: "A farmer carrying two large bundles of harvested rice across a field",
    credit: "Zaheed Sarwer Khan",
    licence: "CC BY 4.0",
    licenceUrl: CC_BY_4,
    source: "https://commons.wikimedia.org/wiki/File:Carrying_paddy_bales_02.jpg",
  },
  riceFarmer: {
    src: "/images/blog/rice-farmer.jpg",
    alt: "A farmer standing in his ripening rice field",
    credit: "Ahsan Ovi",
    licence: "CC0",
    licenceUrl: CC0,
    source: "https://commons.wikimedia.org/wiki/File:A_Village_Farmer_in_Bangladesh.jpg",
  },
  vegetableSeller: {
    src: "/images/blog/vegetable-seller.jpg",
    alt: "A woman sitting beside the greens she brought to sell at a farmers' market in Rajshahi",
    credit: "Nahid Hossain",
    licence: "CC BY-SA 4.0",
    licenceUrl: CC_BY_SA_4,
    source: "https://commons.wikimedia.org/wiki/File:One_woman_selling_her_own_collected_vegetable_at_the_Rajshahi_Local_Farmers_Market.jpg",
  },
  floatingGarden: {
    src: "/images/blog/floating-garden.jpg",
    alt: "Rows of floating vegetable beds and small boats on flooded land, seen from above",
    credit: "Azimronnie",
    licence: "CC BY-SA 4.0",
    licenceUrl: CC_BY_SA_4,
    source: "https://commons.wikimedia.org/wiki/File:Traditional_floating_vegetable_garden_43.jpg",
  },
} satisfies Record<string, BlogPhoto>;

export const POSTS: BlogPost[] = [
  {
    slug: "why-the-farmer-gets-so-little",
    title: "Why the farmer gets so little of what you pay",
    excerpt:
      "Between a field in Rajshahi and a shop in Dhaka, a mango can pass through four or five pairs of hands. Here is where the money goes, and what changes when farmers sell directly.",
    date: "2026-12-02",
    photo: PHOTOS.paddyBundles,
    body: [
      { type: "p", text: "When you buy a kilo of mangoes or a bag of rice in the city, you pay for much more than the fruit or the grain. You pay for every person who handled it on the way to you." },
      { type: "h2", text: "The long road from the field" },
      { type: "p", text: "In most villages a farmer sells at the nearest haat, or to a trader who comes to the farm. That first buyer, often called a faria or paiker, sells to an aratdar, a commission agent in a bigger market town. From there the goods go to a wholesaler in the city, then to a shop, and only then to you." },
      { type: "p", text: "Each step adds the cost of transport, storage and handling, and each person keeps a margin. None of this is wrong in itself: someone has to move a truckload of potatoes from Bogura to Dhaka. But by the time the last margin is added, the person who grew the crop has often received only a small share of the final price." },
      { type: "h2", text: "Why farmers can't simply wait for a better price" },
      { type: "p", text: "A farmer with a field of ripe paddy or a tree full of mangoes cannot wait long. Fruit and vegetables spoil, and most families have nowhere cool to store them. At harvest time everyone in the area sells at once, so prices fall exactly when farmers need to sell." },
      { type: "p", text: "Many farmers also borrow before the season to pay for seed, fertiliser and diesel for the irrigation pump. Some of that money comes from traders, on the understanding that the crop will be sold back to them. This arrangement, known in many areas as dadon, leaves the farmer very little room to bargain." },
      { type: "h2", text: "What changes when the buyer is the customer" },
      { type: "p", text: "Selling directly does not make growing food any easier. What it changes is who sets the price. When farmers list their own produce, they decide what it is worth, and the customer pays for exactly what that farmer sent." },
      { type: "p", text: "That is the idea behind DeshiMart. Farmers, artisans and GI producers open their own store, set their own prices and send their own parcels. Customers see who grew or made each product, and where, and pay in cash when it arrives." },
      { type: "p", text: "A direct sale will not fix every problem in the supply chain. But for a producer who has always sold at the price someone else named, being able to name their own is a real change." },
    ],
  },
  {
    slug: "floods-debt-and-the-harvest",
    title: "Floods, debt and the harvest: the risks a farmer carries",
    excerpt:
      "A season of work can be lost to one flood or one bad week at the market. Farmers carry most of the risk in the food we eat, and a fair price is what helps them start again.",
    date: "2026-11-25",
    photo: PHOTOS.riceFarmer,
    body: [
      { type: "p", text: "Farming in Bangladesh has always meant living with water. The same rivers that make the soil so rich also flood, and along the coast farmers face cyclones and salt water creeping into their fields." },
      { type: "h2", text: "When the season goes wrong" },
      { type: "p", text: "A flood at the wrong moment can drown a rice crop weeks before harvest. Too little rain can ruin a field that depends on it. Because most farmers work small plots, there is rarely a second field, or savings, to fall back on." },
      {
        type: "image",
        photo: PHOTOS.floatingGarden,
        caption: "Floating vegetable beds let farmers keep growing on land that stays flooded for months.",
      },
      { type: "p", text: "Farmers adapt in remarkable ways. In parts of the south, families grow vegetables on floating beds made of water hyacinth and other plants, which rise and fall with the water. Others plant rice varieties bred to survive being underwater for a time." },
      { type: "h2", text: "The cost of starting again" },
      { type: "p", text: "Seed, fertiliser, irrigation and labour all have to be paid for before anything is sold. When a crop fails, the debt for those costs remains. A family that borrowed from a trader may then have to sell next season's crop to the same trader, at the trader's price." },
      { type: "h2", text: "Where a fair price fits in" },
      { type: "p", text: "No website can stop a flood. But a better price for the crops that do reach harvest leaves more money for the next season, and less need to borrow. Selling directly to customers, at a price the farmer sets, is one way to keep more of that money in the village." },
      { type: "p", text: "On DeshiMart, fresh farm listings can show the day the produce was picked, so customers know they are paying for real freshness, and the farmer is the one paid for it." },
    ],
  },
  {
    slug: "from-the-village-haat-to-your-door",
    title: "From the village haat to your door: why small producers are selling online",
    excerpt:
      "The weekly haat can only reach the people who walk to it. Here is what selling online offers farmers and artisans, and what it asks of them.",
    date: "2026-11-18",
    photo: PHOTOS.vegetableSeller,
    body: [
      { type: "p", text: "For generations the haat, the weekly village market, has been where farmers and craftspeople meet their buyers. It is still the heart of rural trade. But a haat can only reach the people who can walk to it." },
      { type: "h2", text: "A phone in the pocket" },
      { type: "p", text: "Mobile phones and mobile money have spread to villages across the country. A producer who can take a clear photo and answer a call can now show their work to a buyer in Dhaka, Chattogram or Sylhet." },
      { type: "h2", text: "What a store of your own offers" },
      { type: "p", text: "A weaver in Narayanganj, a beekeeper near the Sundarbans or a mango grower in Chapainawabganj can reach customers who would never visit their district. They set their own prices, describe their work in their own words and build a reputation through reviews from buyers who received their goods." },
      { type: "p", text: "For GI products such as Jamdani, Rajshahi silk or Bogura doi, a listing that shows the district of origin helps genuine producers stand apart from copies sold under the same name." },
      { type: "h2", text: "What it asks of them" },
      { type: "p", text: "Selling online is still work. Photos need to be clear, stock needs to be kept up to date, and parcels need to be packed well and sent on time. Fresh produce has to reach the customer while it is still fresh." },
      { type: "p", text: "That is why DeshiMart keeps it simple: one form to open a store, a check by our team before it goes live, cash on delivery so customers don't need a card, and a dashboard that shows every new order." },
    ],
  },
];

export function getPost(slug: string): BlogPost | undefined {
  return POSTS.find((p) => p.slug === slug);
}

/** About 200 words a minute. */
export function readingMinutes(post: BlogPost): number {
  const words = [post.title, ...post.body.map((b) => (b.type === "image" ? b.caption : b.text))].join(" ").split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

export function formatPostDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
