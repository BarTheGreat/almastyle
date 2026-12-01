# AlmaStyle demo script

Open http://localhost:5173 (run `npm run dev` first). Reload the page once right before you start.

## 1. Intake (about 20 seconds)
1. **Your Room**: Bentley University · Nathan R. Miller Hall · Miller 204 · Single → *Confirm My Room & Pick a Style*
2. **Style**: leave **Basic Room** selected → *Next: Budget*
3. **Budget**: $800 → *Build My Room in 3D*

## 2. Studio: the stylist designs a room
Type one of these in the chat (or tap its chip). Each run takes about 10 seconds; let it finish before the next.

| Say | What happens |
| --- | --- |
| **I like Star Wars** | Navy and grey room, desk moves under the window, Death Star lamp, LEGO, lightsaber light and Grogu on the desk, real Star Wars poster, Stormtrooper lights. 8 items, $387.83, all real Amazon products. |
| **I like Harry Potter** | Burgundy and gold, bed lofted with a study nook underneath, Marauder's Map, floating candles, wand lamp, LEGO Hogwarts and Hedwig on the desk, Hogwarts crest rug. 8 items, about $328 (est.). |
| **I'm a Swiftie** (or "I like Taylor Swift") | Lavender room, desk at the window, Eras poster, framed vinyl, pink neon sign, purple photo lights, record player and bracelet kit on the desk, pink fur rug. 8 items, about $268 (est.). |
| **Make my room cozy** | Warm colors, rug, string lights, throw pillows, weighted blanket, plant. |
| **I like basketball** / **I like gaming** / **Design a study setup** | Other built-in looks. |
| **I like ___** (any hobby) | Builds a solid base room and tells you to search for that hobby in the buy list. |

Tip: to switch themes cleanly, reload the page first.

## 3. Follow-ups (in between)
After a design finishes, tappable chips appear under the product cards. They only show when they'd do something right now (no "Swap the rug" if there's no rug; at night it offers "Show it in the day"). You can also type these:

| Say | What happens |
| --- | --- |
| **Show it at night** | Night mode: lamps glow, the neon sign glows pink, string lights glow in their own color, and the window shows a starry sky. |
| **Show it in the day** | Back to daylight. |
| **Add more Harry Potter** / **Add more Taylor Swift** / **Add more Star Wars** | Adds that set's extras: trunk, house pennants, book set / cardigan throw, disco ball, photo lights / headphones, LED strip. It never adds a second rug. |
| **Swap the rug** / **Swap the poster** / **Swap the lamp** | Swaps in a different piece from the same theme and says the price difference. Harry Potter: Gryffindor stripe rug, Hogwarts Express poster, Golden Snitch lamp. Taylor Swift: lavender shag rug, Midnights poster, moon lamp. Star Wars: charcoal geometric rug. |
| **Make it cheaper** / **Get it under $200** | Swaps pricey pieces for cheaper ones or drops extras, keeping the themed bedding and poster, then says how much you saved. |
| **Add a bean bag** / **Add a lamp** | Adds that item. In a themed room it picks the themed version (e.g. the moon lamp in the Swiftie room). |
| **Add a rug** | If the room already has one, it offers to swap it instead of stacking a second rug. |
| **Loft my bed** | Raises the bed and tucks the desk underneath. |

## 4. Finish
- **Walk In** tab: arrow keys or WASD to walk, drag to look around.
- **Open full shopping list**: big photos, *Buy on Amazon*, *Mark as bought*, progress bar.
- **Export Plan**: the Move-In Checklist and Amazon Shopping tabs list the room you built. (The 2D Blueprint tab shows the default single-room layout.)

## Good to know
- Star Wars items and the base catalog are real Amazon listings with real photos and links.
- Harry Potter and Taylor Swift items are illustrated, and their prices are marked **est.** (estimates); totals that include them show "≈ … est.". Their Amazon button opens an Amazon search for that item.
- The stylist is a rule-based design agent, not a large language model.
