import { mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const images = {
  "hero-bread": "photo-1509440159596-0249088772ff",
  "restaurant-table": "photo-1515003197210-e0cd71810b5f",
  "bakery-table": "photo-1549931319-a545dcf3bc73",
  "celebration-cake": "photo-1578985545062-69928b1d9587",
  "chef-kitchen": "photo-1577219491135-ce391730fb2c",
  "restaurant-interior": "photo-1517248135467-4c7edcad34c4",
  "classic-loaf": "photo-1586444248902-2f64eddc13df",
  "sourdough": "photo-1589367920969-ab8e050bbb04",
  "wholegrain-loaf": "photo-1598373182133-52452f7691ef",
  "baguette": "photo-1608198093002-ad4e005484ec",
  "milk-bread": "photo-1568254183919-78a4f43a2877",
  "bread-rolls": "photo-1534620808146-d33bb39128b2",
  "jollof-rice": "photo-1604329760661-e71dc83f8f26",
  "fried-rice": "photo-1512058564366-18510be2db19",
  "native-rice": "photo-1516684732162-798a0062be99",
  "peppered-chicken": "photo-1532550907401-a500c9a57435",
  "grilled-fish": "photo-1535399831218-d5bd36d1a6b3",
  "suya": "photo-1555939594-58d7cb561ad1",
  "grilled-beef": "photo-1544025162-d76694265947",
  "vegetable-soup": "photo-1547592180-85f173990554",
  "beans-pottage": "photo-1547592166-23ac45744acd",
  "plantain": "photo-1573821663912-6df460f9c684",
  "small-chops": "photo-1601050690597-df0568f70950",
  "egg-sauce": "photo-1525351484163-7529414344d8",
  "pancakes": "photo-1528207776546-365bb710ee93",
  "french-toast": "photo-1484723091739-30a097e8f929",
  "vanilla-cake": "photo-1464349095431-e9a21285b5f3",
  "red-velvet": "photo-1586788680434-30d324b2d46f",
  "wedding-cake": "photo-1535254973040-607b474cb50d",
  "cupcakes": "photo-1486427944299-d1955d23e34d",
  "strawberry-cake": "photo-1565958011703-44f9829ba187",
  "croissants": "photo-1555507036-ab1f4038808a",
  "cinnamon-rolls": "photo-1509365465985-25d11c17e812",
  "doughnuts": "photo-1551024601-bec78aea704b",
  "cookies": "photo-1499636136210-6f4ee915583e",
  "cheesecake": "photo-1524351199678-941a58a3df50",
  "chapman": "photo-1544145945-f90425340c7e",
  "fresh-juice": "photo-1600271886742-f049cd451bba",
  "coffee": "photo-1495474472287-4d71bcdd2085",
  "smoothie": "photo-1553530666-ba11a7da3888",
};

const output = path.resolve("public/images");
await mkdir(output, { recursive: true });

const entries = Object.entries(images);
let completed = 0;
const results = await Promise.allSettled(
  entries.map(async ([name, id]) => {
    const destination = path.join(output, `${name}.jpg`);
    if (existsSync(destination)) return;
    const source = `https://images.unsplash.com/${id}?auto=format&fit=max&w=1600&q=85`;
    const response = await fetch(source);
    if (!response.ok || !response.headers.get("content-type")?.startsWith("image/")) {
      throw new Error(`${name}: ${response.status} ${response.statusText}`);
    }
    const buffer = Buffer.from(await response.arrayBuffer());
    await writeFile(destination, buffer);
    completed += 1;
    console.log(`Downloaded ${name} (${completed}/${entries.length})`);
  }),
);

const failures = results.filter((result) => result.status === "rejected");
for (const failure of failures) console.error(failure.reason);
if (failures.length) process.exitCode = 1;
