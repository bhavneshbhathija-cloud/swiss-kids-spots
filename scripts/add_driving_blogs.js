/**
 * scripts/add_driving_blogs.js
 * Adds bilingual (EN + DE-CH) Car Driving Day Trips from Zürich guides (Summer, Autumn & Winter)
 * to blog_posts.js with 15 verified real photographs and 100% direct map/trail deep links.
 */
const fs = require('fs');
const path = require('path');

const blogPostsPath = path.join(__dirname, '..', 'blog_posts.js');
let blogs = require(blogPostsPath);

const drivingEn = {
  slug: 'best-car-driving-day-trips-from-zurich-families',
  lang: 'en',
  translationSlug: 'beste-auto-tagesausfluege-ab-zuerich-familien',
  title: '15 Best Car Driving Day Trips from Zürich for Families (Summer, Autumn & Winter)',
  subtitle: 'From turquoise alpine lakes and summer toboggan coasters to above-the-fog autumn sun terraces and trunk-to-snow winter sledging — all 35 to 95 minutes from Zürich with easy parking.',
  metaDescription: 'Discover the 15 best car day trips from Zürich with kids across Summer, Autumn, and Winter: driving times, exact parking garages, EasyPark/Twint tips, stroller access, and direct SwissForKids map links.',
  category: 'Road Trips · From Zürich',
  readTime: '14 min read',
  publishedAt: '2026-12-01',
  heroImage: '/images/driving/drive_summer_3_caumasee.jpg',
  intro: 'While Swiss trains are world-famous, driving from Zürich unlocks a special kind of family freedom: tossing stand-up paddleboards, balance bikes, folding camp chairs, picnic coolers, or wooden Davos sledges straight into the trunk, skipping multi-bus transfers during toddler nap times, and escaping Zürich’s grey autumn and winter fog (Nebelmeer) into alpine sunshine in under 50 minutes. Every destination below sits within 35 to 95 minutes of Zürich, features straightforward valley or mountain-base parking (payable via Twint or EasyPark), and links directly to our interactive map with live MeteoSwiss weather checks.',
  table: {
    title: '15 Best Family Car Day Trips from Zürich at a Glance',
    headers: ['Destination', 'Season', 'Drive from Zürich', 'Best Parking', 'Top Family Highlight'],
    rows: [
      ['1. Klöntalersee (Glarus)', '☀️ Summer', '~55 min (A3)', 'Güntlenau / Vorauen bays', 'Fjord-like swimming lake & pebble beaches'],
      ['2. Flumserberg – Tannenboden', '☀️ Summer', '~55 min (A3)', 'Tannenboden lift parking', '2 km FLOOMZER coaster & CLiiMB ropes park'],
      ['3. Caumasee & Rhine Gorge (Flims)', '☀️ Summer', '~1h 25m (A3/A13)', 'Parkhaus Flims Waldhaus', 'Turquoise lake with free stroller funicular'],
      ['4. Klausen Pass & Urnerboden', '☀️ Summer', '~1h 20m (A3)', 'Urnerboden / Passhöhe', 'Alpine road trip, Stäubifall & cheese dairies'],
      ['5. Sattel-Hochstuckli (Schwyz)', '☀️ Summer', '~40 min (A3/A4)', 'Sattel Gondelbahn lot', '374 m Skywalk bridge, toboggan & bouncy park'],
      ['6. Stoos & Fronalpstock (Schwyz)', '🍂 Autumn', '~45 min (A4)', 'Parkhaus Stoosbahn Schlattli', '110% funicular & 10-lake view above the fog'],
      ['7. Zugerberg (Zug)', '🍂 Autumn', '~35 min (A4)', 'Vordergeissboden / Schönegg', 'Zugiblubbi goblin trail & sunset over fog'],
      ['8. Amden & Arvenbüel (Walensee)', '🍂 Autumn', '~50 min (A3)', 'Arvenbüel end-of-road lot', 'South-facing sun terrace at 1,250 m'],
      ['9. Hallau Vineyards (Schaffhausen)', '🍂 Autumn', '~45 min (A1/A4)', 'Hallau Dorf / Bergkirche', 'Car-free golden vineyard paths & Rhine Falls'],
      ['10. Murgtal Chestnut Trail', '🍂 Autumn', '~55 min (A3)', 'Murg Dorf / Bachlaui', 'Wild sweet-chestnut forest & river firepits'],
      ['11. Hoch-Ybrig & Einsiedeln', '❄️ Winter', '~45–55 min (A3)', 'Weglosen cable car lot', 'Quickest snow park + Einsiedeln Abbey stop'],
      ['12. Elm – Ämpächli (Glarus)', '❄️ Winter', '~1h 15m (A3)', 'Sportbahnen Elm valley lot', '4 km groomed sledging highway & kids snow arena'],
      ['13. Rigi Burggeist & Kaltbad', '❄️ Winter', '~45 min (A4)', 'Kräbel / Goldau / Weggis', 'Sledging above fog + 35 °C mineral baths'],
      ['14. Madrisa Land (Klosters)', '❄️ Winter', '~1h 35m (A3/A13)', 'Madrisa Bergbahnen lot', 'Premier Swiss kids snow park & tubing'],
      ['15. Braunwald (Glarus)', '❄️ Winter', '~1h 10m (A3)', 'Linthal Braunwaldbahn garage', 'Car-free sunny terrace & 3 km sledge run']
    ]
  },
  items: [
    {
      rank: 1,
      name: 'Klöntalersee (Canton Glarus) — Summer Lakeside Escape',
      badge: '☀️ Summer · ~55 min Drive · Lakeside Parking',
      location: 'A3 south to Netstal → Klöntal road; pay-and-display bays at Güntlenau & Vorauen (8750 Klöntal, EasyPark/Twint)',
      hikeId: 'hike-sm-hike-29-3',
      imageUrl: '/images/driving/drive_summer_1_kloentalersee.jpg',
      summary: 'Hemmed in by 2,000-meter vertical limestone walls of Mount Glärnisch, Klöntalersee looks like a Norwegian fjord dropped less than an hour from Zürich. Driving lets you pull into shoreline bays and unload inflatable paddleboards, folding chairs, and picnic coolers steps from the water. Families love skipping stones in the shallow tributary streams and strolling the shaded north-shore path to Gasthof Vorauen’s garden playground.',
      tip: 'On hot July and August Saturdays, arrive before 10:00 AM — the narrow lakeside road gets busy and waterfront bays fill fast. Photo © Beatrice Nuenlist & Markus Capirone / SchweizMobil.'
    },
    {
      rank: 2,
      name: 'Flumserberg – Tannenboden & FLOOMZER Coaster (St. Gallen)',
      badge: '☀️ Summer · ~55 min Drive · Alpine Coaster',
      location: 'A3 south to Exit Flums → wide mountain road up to Parkplatz Tannenboden (8898 Flumserberg)',
      hikeId: 'hike-sm-hike-932-0',
      imageUrl: '/images/driving/drive_summer_2_flumserberg.jpg',
      summary: 'A smooth 55-minute highway-and-pass drive brings you straight to 1,400 meters at Tannenboden, right beside the gondola ticket desks. Kids go wild for the 2-kilometer FLOOMZER alpine coaster (plunging through waves, bridges, and 360° spirals) and the multi-level CLiiMB ropes tower on Prodalp, while parents with rugged strollers can follow the panoramic gravel road to the three mirror lakes of Seebenalp facing the jagged Churfirsten peaks.',
      tip: 'Book a combined gondola + FLOOMZER family ticket at Tannenboden; children aged 3–7 ride the toboggan doubled up with an adult for free. Photo © Charlotte Burren / SchweizMobil.'
    },
    {
      rank: 3,
      name: 'Lake Cauma (Caumasee) & Rhine Gorge (Flims, Graubünden)',
      badge: '☀️ Summer · ~1h 25m Drive · Turquoise Swim Lake',
      location: 'A3 & A13 past Walensee & Chur → Exit Reichenau → Parkhaus Flims Waldhaus (Via Nova, 7018 Flims)',
      hikeId: 'hike-sm-hike-657-0',
      imageUrl: '/images/driving/drive_summer_3_caumasee.jpg',
      summary: 'Nicknamed the "Caribbean of the Alps", Caumasee shimmers in unreal emerald-turquoise hues and warms naturally to 20–24 °C in summer. Driving spares families multiple train-to-PostBus transfers with swim gear: park in the covered Flims Waldhaus garage, walk 10 minutes through fragrant pine woods, and ride the free stroller-friendly inclined funicular lift straight down to the sandy kids’ bay, woodland playground, and pedal-boat dock.',
      tip: 'After your swim, take the flat 25-minute stroller path through Flimserwald to the dramatic Il Spir wooden viewing platform overlooking the white cliffs of the Rhine Gorge (Ruinaulta).'
    },
    {
      rank: 4,
      name: 'Klausen Pass & Urnerboden (Glarus & Uri)',
      badge: '☀️ Summer · ~1h 20m Drive · Iconic Alpine Pass',
      location: 'A3 to Niederurnen → Linthal → Urnerboden (8751 Urnerboden) & Klausen Passhöhe (1,948 m, open June–Oct)',
      hikeId: 'hike-sm-hike-588-0',
      imageUrl: '/images/driving/drive_summer_4_klausenpass.jpg',
      summary: 'One of Switzerland’s grandest summer-only mountain drives climbs out of Glarus onto Urnerboden — Switzerland’s largest cattle alp — before sweeping up dramatic hairpins to the 1,948-meter Klausen Pass summit. Along the flat valley floor of Urnerboden, hundreds of bell-ringing cows graze beside glacial streams, a 10-minute flat walk leads to the roaring Stäubifall waterfall, and a tiny cable car whisks hikers up to Fisetenpass.',
      tip: 'Stop at the Urnerboden alpine dairy (Alpkäserei) to buy fresh mountain cheese and yogurt directly from the herders, and check TCS.ch in spring or October to confirm pass snow clearance.'
    },
    {
      rank: 5,
      name: 'Sattel-Hochstuckli & Mostelberg (Canton Schwyz)',
      badge: '☀️ Summer · ~40 min Drive · Skywalk & Tubing',
      location: 'A3 & A4 via Richterswil or Zug → Sattel Gondelbahn Parking (Eumatt, 6417 Sattel)',
      hikeId: 'hike-sm-hike-836-0',
      imageUrl: '/images/driving/drive_summer_5_sattel_hochstuckli.jpg',
      summary: 'Just 40 minutes from Zürich, Sattel-Hochstuckli packs maximum kid excitement per minute of driving. Park right beside the valley station and board the world’s first revolving gondola up to Mostelberg (1,200 m). Waiting right outside the top station are the 374-meter Raiffeisen Skywalk suspension bridge (stroller-passable!), the Stuckli Rondo summer toboggan run, a 120-meter snowless tubing slide, and a sprawling bouncy-castle village.',
      tip: 'Walk the stroller-friendly Rondos Kinderwelt loop across the suspension bridge and back (~45 mins) with barbecue firepits along the forest edge. Photo © Hansruedi Baetschmann / SchweizMobil.'
    },
    {
      rank: 6,
      name: 'Stoos & Fronalpstock (Schwyz) — Above the Autumn Fog',
      badge: '🍂 Autumn · ~45 min Drive · 110% Funicular',
      location: 'A4 south to Schwyz → Muotathal road → Parkhaus Stoosbahn Schlattli (Grundstrasse 232, 6430 Schwyz)',
      hikeId: 'hike-sm-hike-827-0',
      imageUrl: '/images/driving/drive_autumn_1_stoos_fronalpstock.jpg',
      summary: 'When grey autumn stratus fog blankets Zürich for days, a 45-minute drive to the modern multi-story garage inside the Stoosbahn valley station is the ultimate mood booster. Ride the rotating cylindrical cabins of the world’s steepest funicular (110% gradient) into car-free Stoos (1,300 m), then take the covered chairlift up to Fronalpstock (1,922 m) for a jaw-dropping 360° panorama over 10 lakes and a glowing white sea of clouds.',
      tip: 'With younger kids or strollers, pair the Fronalpstock summit playground (complete with resident dwarf goats) with the flat wooden boardwalk of the Stoos Moor Trail (Teufböni). Photo © Seraina Etter / SchweizMobil.'
    },
    {
      rank: 7,
      name: 'Zugerberg & Zugiblubbi Trail (Canton Zug)',
      badge: '🍂 Autumn · ~35 min Drive · Closest Fog Escape',
      location: 'A4 south to Zug → Schönegg funicular parking (6300 Zug) or mountain road up to Vordergeissboden',
      spotId: 'excel-spot-1784120041256-20',
      imageUrl: '/images/driving/drive_autumn_2_zugerberg.jpg',
      summary: 'Only 35 minutes from central Zürich, the sun-drenched plateau of Zugerberg (~1,000 m) is local families’ secret weapon for golden October afternoons. Kids follow the 5-kilometer Zugiblubbi adventure story trail hunting for hidden diamond stations through beech woods and high moors, burn off energy on the giant Schattwäldli forest playground with zip lines and wood-fired grills, and watch fiery sunsets over Mount Rigi and Pilatus.',
      tip: 'Note that the final summit road section is restricted on Sundays and public holidays — on Sundays, park easily at the Schönegg valley lot and take the 8-minute Zugerbergbahn funicular straight up. Photo © Philipp Kleger / SchweizMobil.'
    },
    {
      rank: 8,
      name: 'Amden & Arvenbüel Sun Terrace (Above Lake Walen)',
      badge: '🍂 Autumn · ~50 min Drive · South-Facing Sun',
      location: 'A3 south to Exit Weesen → cliffside tunnel road via Amden to Parkplatz Arvenbüel (8873 Amden, 1,250 m)',
      hikeId: 'hike-sm-hike-929-0',
      imageUrl: '/images/driving/drive_autumn_3_amden_walensee.jpg',
      summary: 'Perched on a sheltered, south-facing shelf high above fjord-like Lake Walen, Arvenbüel (1,250 m) traps warm autumn sunshine long after the valley below slips into shadow. Even the drive up from Weesen — threading rock-hewn cliff tunnels overlooking emerald water — feels like an adventure. From the Arvenbüel parking lot, gentle paths wind across golden blueberry moors and pine groves facing the limestone walls of the Leistchamm.',
      tip: 'Stop at Café Leistkamm or Restaurant Arvenbüel’s sun terrace right by the parking lot for homemade fruit tarts while kids play within sight. Photo © Claudine Sydler / SchweizMobil.'
    },
    {
      rank: 9,
      name: 'Hallau Vineyards & Blauburgunderland (Schaffhausen)',
      badge: '🍂 Autumn · ~45 min Drive · Golden Vineyards',
      location: 'A1/A4 north via Bülach or Schaffhausen → Klettgau → Bergkirche St. Moritz parking (8215 Hallau)',
      hikeId: 'hike-sm-hike-34-1',
      imageUrl: '/images/driving/drive_autumn_4_hallau_vineyards.jpg',
      summary: 'Throughout October, German-speaking Switzerland’s largest contiguous wine country blazes in brilliant shades of amber, gold, and crimson. Park right below the storybook hilltop church of Bergkirche St. Moritz above Hallau and roll out strollers, scooters, or kids’ balance bikes along smooth, car-free vineyard lanes. Seasonal Besenbeiz farm taverns serve fresh alcohol-free grape must (Süssmost/Suser), pumpkin soup, and warm onion tart.',
      tip: 'Combine your vineyard walk with a 20-minute detour on the drive back to Zürich at Schloss Laufen am Rheinfall — parking sits directly off the highway exit and autumn mist over Europe’s biggest waterfall is magical. Photo © Hansruedi Baetschmann / SchweizMobil.'
    },
    {
      rank: 10,
      name: 'Murgtal Sweet Chestnut & Gorge Trail (Lake Walen)',
      badge: '🍂 Autumn · ~55 min Drive · Chestnut Gathering',
      location: 'A3 south along Walensee → Exit Murg → Murg Dorf parking or Murgtal valley road (8877 Murg)',
      hikeId: 'hike-sm-hike-933-0',
      imageUrl: '/images/driving/drive_autumn_5_murgtal.jpg',
      summary: 'Thanks to the mild Föhn wind funneled down Lake Walen, Murg is home to over 1,850 wild sweet-chestnut trees — one of the largest chestnut groves north of the Alps. In October, bring small cloth bags so children can forage real fallen chestnuts along the easy 2.5-kilometer Kastanienweg loop above the village, or drive further up the mossy Murgbach gorge road (small road-toll meter via coin/Twint) for riverside firepits.',
      tip: 'Before heading home, let kids play right on the pebbled shoreline playground at Murg Strandbad directly beside the lake. Photo © Claudine Sydler / SchweizMobil.'
    },
    {
      rank: 11,
      name: 'Hoch-Ybrig & Einsiedeln (Canton Schwyz)',
      badge: '❄️ Winter · ~45–55 min Drive · Fast Snow Escape',
      location: 'A3 south to Richterswil → Einsiedeln (Parkhaus Brüel) → Weglosen Gondola Lot (Weglosenstrasse, 8842 Unteriberg)',
      hikeId: 'hike-sm-winterhike-555-0',
      imageUrl: '/images/driving/drive_winter_1_hochybrig_einsiedeln.jpg',
      summary: 'When kids wake up begging to play in real snow without a long mountain drive, Einsiedeln and Hoch-Ybrig are unbeatable. Drive 55 minutes to the vast open-air parking lot directly beside the Weglosen aerial cableway for beginner kids’ magic carpets and alpine sun terraces, or stay in the high valley around Einsiedeln (900 m) for wide, groomed winter walking trails along frozen Sihlsee where toddlers can be pulled effortlessly on a wooden sledge.',
      tip: 'On the drive back toward Zürich, pause in Einsiedeln to admire the monumental Baroque Benedictine Monastery and pick up warm honey-spice Schafböcke pastries from Café Tulipan. Photo © Charlotte Burren / SchweizMobil.'
    },
    {
      rank: 12,
      name: 'Elm – Ämpächli 4 km Sledging & Kids’ Snow Arena (Glarus)',
      badge: '❄️ Winter · ~1h 15m Drive · 4 km Sledge Run',
      location: 'A3 south to Niederurnen → Glarus → Schwanden → Sportbahnen Elm Parking (Obmoos, 8767 Elm)',
      hikeId: 'hike-sm-sledge-630-0',
      imageUrl: '/images/driving/drive_winter_2_elm_sledging.jpg',
      summary: 'Elm is one of Eastern Switzerland’s best-kept family winter secrets. The snow-cleared valley road leads straight to a spacious parking lot beside the 6-seater gondola. Up at Ämpächli (1,480 m), the sunny Kinderarena spoils young children with a snow carousel, beginner magic carpets, and an igloo village, while the dedicated 4-kilometer groomed sledging run sweeps all the way back down through snowy spruce woods right to your parked car.',
      tip: 'Pull your own sledges out of the car trunk or rent high-grip Ghirardelli sport sleds right at the Ämpächli mountain station. Photo © Nadine Philippi / SchweizMobil.'
    },
    {
      rank: 13,
      name: 'Rigi Burggeist Sledging & Rigi Kaltbad Mineral Baths',
      badge: '❄️ Winter · ~45 min Drive · Sledge + 35 °C Spa',
      location: 'A4 south to Arth-Goldau → Parkplatz Kräbelbahn (6410 Goldau) or Weggis Luftseilbahn parking',
      hikeId: 'hike-sm-sledge-303-0',
      imageUrl: '/images/driving/drive_winter_3_rigi_burggeist.jpg',
      summary: 'Few winter day trips combine exhilarating sledging above a sea of fog with steaming outdoor thermal waters. Park at Kräbel just off the A4 highway and ride the Kräbel–Rigi Scheidegg cable car up into the sunshine for the scenic Rigi Burggeist–Gschwänd sledging run, or park at Goldau/Weggis to reach car-free Rigi Kaltbad, where kids are welcome inside Mario Botta’s 35 °C indoor-outdoor mineral pool gazing straight at snow-capped peaks.',
      tip: 'Pack swimsuits and microfiber towels in a daypack alongside winter gear — soaking in 35 °C mineral water while watching snow on the pines is unforgettable for kids. Photo © SchweizMobil.'
    },
    {
      rank: 14,
      name: 'Madrisa Land Family Snow Park (Klosters, Graubünden)',
      badge: '❄️ Winter · ~1h 35m Drive · #1 Kids Snow Park',
      location: 'A3 & A13 four-lane motorway to Landquart → Prättigau road → Madrisa Bergbahnen Parking (Madrisastrasse 7, 7252 Klosters Dorf)',
      hikeId: 'hike-sm-winterhike-243-0',
      imageUrl: '/images/driving/drive_winter_4_madrisa_klosters.jpg',
      summary: 'Almost the entire drive from Zürich to Landquart runs on fast, flat motorway before a well-cleared valley climb into Klosters Dorf. Step-free gondola cabins carry strollers and families up to Madrisa-Land (1,887 m) — widely considered Switzerland’s premier snow adventure park for children, featuring four magic-carpet conveyor lifts, a dedicated snow-tubing run, bouncy castles in the snow, and sunny winter walking loops.',
      tip: 'Non-skiing parents and grandparents can buy a discounted pedestrian & Madrisa-Land pass while keeping eyes on kids from the panoramic Madrisa-Alp sun deck. Photo © Jakob Etter / SchweizMobil.'
    },
    {
      rank: 15,
      name: 'Braunwald Car-Free Winter Terrace (Canton Glarus)',
      badge: '❄️ Winter · ~1h 10m Drive · Sunny 3 km Sledging',
      location: 'A3 south to Niederurnen → valley road to Parkhaus Braunwaldbahn (Stachelbergstrasse 2, 8783 Linthal)',
      hikeId: 'hike-sm-sledge-621-0',
      imageUrl: '/images/driving/drive_winter_5_braunwald_winter.jpg',
      summary: 'No icy mountain hairpin driving required: cruise comfortably along the Glarus valley floor into the covered parking garage at Linthal station, then ride the 7-minute funicular straight up into car-free, south-facing Braunwald (1,250 m). Horse-drawn sleighs jingle down snowy lanes, and the wide, family-friendly 3-kilometer Grotzenbüel–Hüttenberg sledging piste glides down beneath the towering white wall of the Tödi massif.',
      tip: 'Little ones aged 2–6 also love the free Zwerg Bartli winter fairytale spots and beginner snow playground at Hüttenberg right near the top of the funicular. Photo © Nadine Philippi / SchweizMobil.'
    }
  ],
  internalLinks: [
    { href: '/blog/best-summer-family-hikes-switzerland', label: 'Best Summer Family Hikes' },
    { href: '/blog/best-autumn-family-hikes-switzerland', label: 'Best Autumn Family Hikes' },
    { href: '/blog/best-sledging-runs-switzerland-by-distance-and-price', label: 'Best Sledging Runs by Distance & Price' },
    { href: '/blog/top-mineral-baths-thermal-spas-families-switzerland', label: 'Top Family Mineral Baths' },
    { href: '/', label: 'Interactive Map & Live Weather' }
  ]
};

const drivingDe = {
  slug: 'beste-auto-tagesausfluege-ab-zuerich-familien',
  lang: 'de',
  translationSlug: 'best-car-driving-day-trips-from-zurich-families',
  title: 'Die 15 besten Auto-Tagesausflüge ab Zürich für Familien (Sommer, Herbst & Winter)',
  subtitle: 'Türkisblaue Bergseen, Sommerrodelbahnen, sonnige Nebelmeer-Terrassen im Herbst und Schlittelpisten direkt ab Talparkplatz – alle in 35 bis 95 Minuten mit dem Auto ab Zürich erreichbar.',
  metaDescription: 'Die 15 schönsten Tagesausflüge mit dem Auto ab Zürich für Familien im Sommer, Herbst und Winter: exakte Fahrzeiten, Parkhäuser, Twint/EasyPark-Tipps, Kinderwagentauglichkeit und direkte Kartenlinks.',
  category: 'Auto-Ausflüge · Ab Zürich',
  readTime: '14 Min. Lesezeit',
  publishedAt: '2026-12-01',
  heroImage: '/images/driving/drive_summer_3_caumasee.jpg',
  intro: 'Obwohl der Schweizer ÖV Weltklasse ist, bietet das Auto bei Familienausflügen ab Zürich unschlagbare Vorteile: Stand-up-Paddles, Laufräder, Bollerwagen, Picknick-Kühlboxen oder Holzschlitten wandern einfach in den Kofferraum, müde Kleinkinder schlafen auf der Rückfahrt entspannt ohne Umsteigen, und bei grauem Hochnebel im Mittelland steht man in 35 bis 50 Minuten über der Nebelgrenze an der warmen Bergsonne. Alle 15 Ausflugsziele liegen 35 bis 95 Fahrminuten von Zürich entfernt, verfügen über unkomplizierte Parkplätze direkt am See oder an der Talstation (per Twint oder EasyPark zahlbar) und sind direkt mit unserer interaktiven Karte verknüpft.',
  table: {
    title: '15 Top Auto-Ausflüge ab Zürich für Familien im Schnellvergleich',
    headers: ['Ausflugsziel', 'Saison', 'Fahrzeit ab ZH', 'Bester Parkplatz', 'Top-Highlight für Kinder'],
    rows: [
      ['1. Klöntalersee (Glarus)', '☀️ Sommer', '~55 Min. (A3)', 'Uferparkplätze Güntlenau / Vorauen', 'Fjord-Kulisse, Kiesstrände & SUP-Paradies'],
      ['2. Flumserberg – Tannenboden', '☀️ Sommer', '~55 Min. (A3)', 'Parkplatz Tannenboden', '2 km FLOOMZER-Rodelbahn & CLiiMB Kletterturm'],
      ['3. Caumasee & Rheinschlucht', '☀️ Sommer', '~1 Std. 25 (A3/A13)', 'Parkhaus Flims Waldhaus', 'Türkisblauer Badesee mit Gratis-Schräglift'],
      ['4. Klausenpass & Urnerboden', '☀️ Sommer', '~1 Std. 20 (A3)', 'Urnerboden / Passhöhe', 'Traum-Passstrasse, Stäubifall & Alpkäserei'],
      ['5. Sattel-Hochstuckli (Schwyz)', '☀️ Sommer', '~40 Min. (A3/A4)', 'Talstation Sattel', '374 m Hängebrücke, Sommerrodeln & Hüpfburgen'],
      ['6. Stoos & Fronalpstock', '🍂 Herbst', '~45 Min. (A4)', 'Parkhaus Stoosbahn Schlattli', 'Steilste Standseilbahn & 10-Seen-Blick über Nebel'],
      ['7. Zugerberg (Zug)', '🍂 Herbst', '~35 Min. (A4)', 'Schönegg / Vordergeissboden', 'Zugiblubbi Erlebnisweg & Riesenspielplatz'],
      ['8. Amden & Arvenbüel', '🍂 Herbst', '~50 Min. (A3)', 'Parkplatz Arvenbüel', 'Südseitige Sonnenterrasse auf 1\'250 m ü. M.'],
      ['9. Hallauer Rebberge', '🍂 Herbst', '~45 Min. (A1/A4)', 'Bergkirche St. Moritz Hallau', 'Autofreie goldene Rebwege, Suser & Rheinfall'],
      ['10. Murgtal Kastanienweg', '🍂 Herbst', '~55 Min. (A3)', 'Murg Dorf / Bachlaui', 'Echte Edelkastanien sammeln & Feuerstellen'],
      ['11. Hoch-Ybrig & Einsiedeln', '❄️ Winter', '~45–55 Min. (A3)', 'Talstation Weglosen / Brüel', 'Schnellster Schnee-Ausflug & Klosterplatz'],
      ['12. Elm – Ämpächli (Glarus)', '❄️ Winter', '~1 Std. 15 (A3)', 'Sportbahnen Elm Talstation', '4 km Schlittelbahn direkt bis zum Auto'],
      ['13. Rigi Burggeist & Kaltbad', '❄️ Winter', '~45 Min. (A4)', 'Kräbel / Goldau / Weggis', 'Schlitteln über dem Nebel + 35 °C Mineralbad'],
      ['14. Madrisa-Land (Klosters)', '❄️ Winter', '~1 Std. 35 (A3/A13)', 'Parkplatz Madrisa Klosters', 'Schweizer Top-Schneeerlebnispark & Snowtubing'],
      ['15. Braunwald (Glarus)', '❄️ Winter', '~1 Std. 10 (A3)', 'Parkhaus Linthal Braunwaldbahn', 'Autofreie Sonnenterrasse & 3 km Schlittelpiste']
    ]
  },
  items: [
    {
      rank: 1,
      name: 'Klöntalersee (Kanton Glarus) – Sommerfrische am Bergfjord',
      badge: '☀️ Sommer · ~55 Min. Fahrt · Parken direkt am See',
      location: 'A3 Richtung Chur bis Netstal → Klöntalerstrasse; Uferparkplätze Güntlenau & Vorauen (8750 Klöntal, EasyPark/Twint)',
      hikeId: 'hike-sm-hike-29-3',
      imageUrl: '/images/driving/drive_summer_1_kloentalersee.jpg',
      summary: 'Eingerahmt von den fast 2\'000 Meter steil aufragenden Kalkwänden des Glärnisch wirkt der Klöntalersee wie ein norwegischer Fjord – keine Stunde von Zürich entfernt. Mit dem Auto parkiert man direkt an den flachen Kiesbuchten und lädt Stand-up-Paddles, Badeboote und Picknickdecken unmittelbar am Ufer aus. Kinder lieben das Steinehüpfen an den klaren Bergbächen und den schattigen Uferweg bis zum Gartenspielplatz des Gasthofs Vorauen.',
      tip: 'An heissen Hochsommer-Wochenenden vor 10:00 Uhr anreisen, da die Uferparkplätze rasch belegt sind. Foto © Beatrice Nuenlist & Markus Capirone / SchweizMobil.'
    },
    {
      rank: 2,
      name: 'Flumserberg – Tannenboden & FLOOMZER Rodelbahn (St. Gallen)',
      badge: '☀️ Sommer · ~55 Min. Fahrt · Sommerrodelbahn',
      location: 'A3 Süd bis Ausfahrt Flums → gut ausgebaute Bergstrasse bis Grossparkplatz Tannenboden (8898 Flumserberg)',
      hikeId: 'hike-sm-hike-932-0',
      imageUrl: '/images/driving/drive_summer_2_flumserberg.jpg',
      summary: 'Über die A3 und eine breite Panoramastrasse gelangt man ohne Umsteigen direkt auf 1\'400 Meter Höhe an die Gondelbahn Tannenboden. Dort warten gleich zwei Familien-Magneten: Die 2 Kilometer lange Alpen-Achterbahn FLOOMZER mit Kreisel, Wellen und Tunneln sowie der Kletterturm CLiiMB auf Prodalp. Wer mit einem geländetauglichen Kinderwagen unterwegs ist, spaziert auf dem breiten Höhenweg zu den drei glasklaren Bergseen der Seebenalp.',
      tip: 'Kombiticket für Bergbahn und FLOOMZER lösen – Kinder von 3 bis 7 Jahren rodeln in Begleitung eines Erwachsenen gratis mit. Foto © Charlotte Burren / SchweizMobil.'
    },
    {
      rank: 3,
      name: 'Caumasee & Rheinschlucht «Il Spir» (Flims, Graubünden)',
      badge: '☀️ Sommer · ~1 Std. 25 Fahrt · Türkisblauer Badesee',
      location: 'A3 & A13 via Walensee–Chur bis Ausfahrt Reichenau → Parkhaus Flims Waldhaus (Via Nova, 7018 Flims)',
      hikeId: 'hike-sm-hike-657-0',
      imageUrl: '/images/driving/drive_summer_3_caumasee.jpg',
      summary: 'Als «Karibik der Alpen» leuchtet der Caumasee in unwirklichem Smaragdgrün und erwärmt sich im Sommer auf angenehme 20 bis 24 °C. Mit dem Auto entfällt das Schleppen der Badetaschen durch Zug und Postauto: Im Parkhaus Flims Waldhaus parkieren, 10 Minuten durch den duftenden Flimserwald spazieren und kostenlos mit dem kinderwagentauglichen Schräglift direkt hinunter ans flache Kinderufer, zum Waldspielplatz und zum Pedalo-Verleih schweben.',
      tip: 'Nach dem Baden lohnt sich der flache, kinderwagentaugliche Waldspaziergang (ca. 25 Min.) zur spektakulären Aussichtsplattform «Il Spir» hoch über dem «Swiss Grand Canyon» der Rheinschlucht.'
    },
    {
      rank: 4,
      name: 'Klausenpass & Urnerboden (Glarus & Uri)',
      badge: '☀️ Sommer · ~1 Std. 20 Fahrt · Legendäre Alpenpass-Fahrt',
      location: 'A3 bis Niederurnen → Linthal → Urnerboden (8751 Urnerboden) & Klausen-Passhöhe (1\'948 m ü. M., offen Juni–Okt.)',
      hikeId: 'hike-sm-hike-588-0',
      imageUrl: '/images/driving/drive_summer_4_klausenpass.jpg',
      summary: 'Eine der eindrücklichsten Passfahrten der Schweiz führt aus dem Glarnerland hinauf auf den Urnerboden – die grösste bestossene Kuhalp der Schweiz – und weiter in weiten Kehren auf die 1\'948 Meter hohe Klausen-Passhöhe. Auf dem flachen Talboden des Urnerbodens weiden im Sommer hunderte Kühe neben glitzernden Gletscherbächen; ein kurzer, ebener Spaziergang führt zum tosenden Stäubifall, während eine kleine Luftseilbahn hinauf zum Fisetenpass schwebt.',
      tip: 'Unbedingt bei der Alpkäserei Urnerboden anhalten und frischen Urnerboden-Alpkäse sowie Hausjoghurt direkt ab Alp kaufen. Vor der Fahrt im Frühling oder Oktober auf TCS.ch die Passöffnung prüfen.'
    },
    {
      rank: 5,
      name: 'Sattel-Hochstuckli & Mostelberg (Kanton Schwyz)',
      badge: '☀️ Sommer · ~40 Min. Fahrt · Hängebrücke & Tubing',
      location: 'A3 & A4 via Richterswil oder Zug → Parkplatz Sattel-Hochstuckli Talstation (Eumatt, 6417 Sattel)',
      hikeId: 'hike-sm-hike-836-0',
      imageUrl: '/images/driving/drive_summer_5_sattel_hochstuckli.jpg',
      summary: 'Nur 40 Autominuten ab Zürich bietet Sattel-Hochstuckli maximale Action bei minimaler Fahrzeit. Direkt neben der Talstation parkieren und mit der ersten Drehgondelbahn der Welt hinauf auf den Mostelberg (1\'200 m) schweben. Direkt an der Bergstation warten die 374 Meter lange Fussgänger-Hängebrücke «Raiffeisen Skywalk» (kinderwagentauglich!), die Sommerrodelbahn Stuckli Rondo, eine 120-Meter-Tubingbahn und ein riesiges Hüpfburgen-Paradies.',
      tip: 'Der kinderwagentaugliche Brückenrundweg über den Skywalk dauert gemütliche 45 Minuten und führt direkt an schönen Waldrand-Feuerstellen vorbei. Foto © Hansruedi Baetschmann / SchweizMobil.'
    },
    {
      rank: 6,
      name: 'Stoos & Fronalpstock (Schwyz) – Über das Herbst-Nebelmeer',
      badge: '🍂 Herbst · ~45 Min. Fahrt · Steilste Standseilbahn',
      location: 'A4 Süd bis Schwyz → Richtung Muotathal → Parkhaus Stoosbahn Schlattli (Grundstrasse 232, 6430 Schwyz)',
      hikeId: 'hike-sm-hike-827-0',
      imageUrl: '/images/driving/drive_autumn_1_stoos_fronalpstock.jpg',
      summary: 'Wenn im Oktober und November zäher Hochnebel über Zürich hängt, fährt man in 45 Minuten direkt ins moderne Parkhaus im Bauch der Stoosbahn-Talstation. Die runden Kabinen der steilsten Standseilbahn der Welt (110 % Steigung) bringen Familien ins autofreie Bergdorf Stoos (1\'300 m) – und per Sesselbahn weiter auf den Fronalpstock (1\'922 m), wo ein überwältigender 360°-Panoramablick über zehn Seen und ein weisses Wolkenmeer wartet.',
      tip: 'Mit kleineren Kindern den Gipfelspielplatz samt Zwergziegen auf dem Fronalpstock mit dem flachen Holzbohlen-Moorweg Teufböni unten auf dem Stoos kombinieren. Foto © Seraina Etter / SchweizMobil.'
    },
    {
      rank: 7,
      name: 'Zugerberg & Zugiblubbi Erlebnisweg (Kanton Zug)',
      badge: '🍂 Herbst · ~35 Min. Fahrt · Schnellste Nebelflucht',
      location: 'A4 Richtung Zug → Parkplatz Talstation Schönegg (6300 Zug) oder Werktags-Bergstrasse bis Vordergeissboden',
      spotId: 'excel-spot-1784120041256-20',
      imageUrl: '/images/driving/drive_autumn_2_zugerberg.jpg',
      summary: 'Kaum 35 Minuten von Zürich entfernt ist das sonnige Hochplateau des Zugerbergs (~1\'000 m) der schnellste Ausweg aus dem Zürcher Herbstgrau. Auf dem 5 Kilometer langen Zugiblubbi-Erlebnisweg suchen Kinder an acht Spiel- und Rätselposten nach dem gestohlenen Diamanten des Berggeists, toben sich auf dem grossen Abenteuerspielplatz Schattwäldli mit Seilbahn und Feuerstellen aus und geniessen goldene Sonnenuntergänge gegenüber Rigi und Pilatus.',
      tip: 'Wichtig für Autofahrer: An Sonn- und allgemeinen Feiertagen ist der oberste Strassenabschnitt mit Fahrverbot belegt – dann bequem an der Talstation Schönegg parkieren und in 8 Minuten mit der Standseilbahn hochfahren. Foto © Philipp Kleger / SchweizMobil.'
    },
    {
      rank: 8,
      name: 'Amden & Arvenbüel Sonnenterrasse (Über dem Walensee)',
      badge: '🍂 Herbst · ~50 Min. Fahrt · Südhang-Sonne pur',
      location: 'A3 Süd bis Ausfahrt Weesen → aussichtsreiche Felsentunnel-Strasse via Amden bis Parkplatz Arvenbüel (8873 Amden, 1\'250 m)',
      hikeId: 'hike-sm-hike-929-0',
      imageUrl: '/images/driving/drive_autumn_3_amden_walensee.jpg',
      summary: 'Windgeschützt auf einem südexponierten Hochplateau hoch über dem tiefblauen Walensee gelegen, fängt Arvenbüel (1\'250 m) die warme Herbstsonne bis in den späten Nachmittag ein. Schon die Anfahrt ab Weesen durch in den Fels gehauene Aussichtstunnels über dem See ist ein Erlebnis. Ab dem Parkplatz Arvenbüel führen gemütliche Familienwege durch goldgelb verfärbte Heidelbeermoore und Arvenwälder mit Blick auf die Churfirsten.',
      tip: 'Direkt beim Parkplatz laden Sonnenterrassen zu hausgemachter Wähe ein, während die Kinder auf der Wiese im Blickfeld spielen können. Foto © Claudine Sydler / SchweizMobil.'
    },
    {
      rank: 9,
      name: 'Hallauer Rebberge & Blauburgunderland (Schaffhausen)',
      badge: '🍂 Herbst · ~45 Min. Fahrt · Goldene Weinberge',
      location: 'A1/A4 Nord via Bülach oder Schaffhausen → Klettgau → Parkplatz bei der Bergkirche St. Moritz (8215 Hallau)',
      hikeId: 'hike-sm-hike-34-1',
      imageUrl: '/images/driving/drive_autumn_4_hallau_vineyards.jpg',
      summary: 'Im Oktober verwandelt sich das grösste zusammenhängende Rebgebiet der Deutschschweiz in ein leuchtendes Meer aus Gold und Burgunderrot. Direkt unterhalb der malerischen Bergkirche St. Moritz über Hallau parkieren und Kinderwagen, Trottinetts oder Laufräder ausladen: Die asphaltierten, komplett autofreien Rebwege sind ideal für kleine Rollen, und gemütliche Besenbeizen servieren frischen alkoholfreien Traubenmost, Kürbissuppe und Wähen.',
      tip: 'Auf dem Rückweg nach Zürich lohnt sich ein 20-minütiger Zwischenstopp beim Schloss Laufen am Rheinfall – der Parkplatz liegt direkt an der Ausfahrt. Foto © Hansruedi Baetschmann / SchweizMobil.'
    },
    {
      rank: 10,
      name: 'Murgtal Kastanienweg & Schluchtenweg (Walensee)',
      badge: '🍂 Herbst · ~55 Min. Fahrt · Marroni sammeln',
      location: 'A3 Süd entlang des Walensees → Ausfahrt Murg → Parkplatz Murg Dorf oder Murgtalstrasse (8877 Murg)',
      hikeId: 'hike-sm-hike-933-0',
      imageUrl: '/images/driving/drive_autumn_5_murgtal.jpg',
      summary: 'Dank des milden Föhnklimas am Walensee gedeihen rund um Murg über 1\'850 Edelkastanienbäume – einer der grössten Kastanienhaine nördlich der Alpen. Im Oktober können Kinder mit kleinen Stoffbeuteln auf dem einfachen, 2,5 Kilometer langen Kastanienweg oberhalb des Dorfes echte Marroni aus den stacheligen Hüllen sammeln oder mit dem Auto weiter ins romantische Murgtal (kleine Strassengebühr per Twint/Münz) zu Bach-Feuerstellen fahren.',
      tip: 'Zum Abschluss unbedingt noch am flachen Kiesufer-Spielplatz beim Strandbad Murg direkt am Walensee vorbeischauen. Foto © Claudine Sydler / SchweizMobil.'
    },
    {
      rank: 11,
      name: 'Hoch-Ybrig & Einsiedeln (Kanton Schwyz)',
      badge: '❄️ Winter · ~45–55 Min. Fahrt · Schnellster Schnee-Spass',
      location: 'A3 Süd bis Richterswil → Einsiedeln (Parkhaus Brüel) → Talstation Weglosen (Weglosenstrasse, 8842 Unteriberg)',
      hikeId: 'hike-sm-winterhike-555-0',
      imageUrl: '/images/driving/drive_winter_1_hochybrig_einsiedeln.jpg',
      summary: 'Wenn die Kinder am Wochenende spontan in den Schnee wollen, ohne lange Pässe zu fahren, sind Einsiedeln und Hoch-Ybrig unschlagbar. In 55 Minuten steht man auf dem riesigen Gratis-Parkplatz direkt neben der Luftseilbahn Weglosen mit Kinder-Zauberteppichen und Sonnenterrassen – oder man zieht Kleinkinder auf dem flachen, sonnigen Sihlsee-Winterwanderweg in Einsiedeln (900 m) entspannt auf dem Holzschlitten durch die verschneite Moorlandschaft.',
      tip: 'Auf der Heimfahrt in Einsiedeln beim imposanten Barockkloster halten und in der Traditionsbäckerei frische Einsiedler «Schafböcke» für die Rückfahrt holen. Foto © Charlotte Burren / SchweizMobil.'
    },
    {
      rank: 12,
      name: 'Elm – Ämpächli 4 km Schlittelbahn & Kinder-Arena (Glarus)',
      badge: '❄️ Winter · ~1 Std. 15 Fahrt · 4 km Schlittelspass',
      location: 'A3 Süd bis Niederurnen → Glarus → Schwanden → Parkplatz Sportbahnen Elm (Obmoos, 8767 Elm)',
      hikeId: 'hike-sm-sledge-630-0',
      imageUrl: '/images/driving/drive_winter_2_elm_sledging.jpg',
      summary: 'Elm im hinteren Glarnerland ist ein echter Geheimtipp für entspannte Familien-Wintertage. Über die gut geräumte Talstrasse rollt man direkt auf den grossen Parkplatz neben der 6er-Gondelbahn. Oben auf Ämpächli (1\'480 m) begeistert die sonnige Kinder-Arena mit Schneekarussell, Zauberteppichen und Iglu, während die separat geführte, bestens präparierte 4-Kilometer-Schlittelbahn schwungvoll durch den verschneiten Tannenwald direkt zurück bis vors geparkte Auto führt.',
      tip: 'Eigene Holzschlitten aus dem Kofferraum mitnehmen oder direkt an der Bergstation Ämpächli spurstabile Sportrodel mieten. Foto © Nadine Philippi / SchweizMobil.'
    },
    {
      rank: 13,
      name: 'Rigi Burggeist Schlitteln & Mineralbad Rigi Kaltbad',
      badge: '❄️ Winter · ~45 Min. Fahrt · Schlitteln + 35 °C Bad',
      location: 'A4 Süd bis Arth-Goldau → Parkplatz Kräbelbahn (6410 Goldau) oder Parkplatz Luftseilbahn Weggis',
      hikeId: 'hike-sm-sledge-303-0',
      imageUrl: '/images/driving/drive_winter_3_rigi_burggeist.jpg',
      summary: 'Kaum ein Winterausflug verbindet rasanten Schlittelspass über dem Nebelmeer so schön mit wohlig-warmem Thermalwasser. Beim Bahnhof Kräbel unweit der A4 parkieren und mit der Luftseilbahn hinauf zur Rigi Scheidegg / Burggeist schweben, wo die 3,5 Kilometer lange Schlittelpiste nach Gschwänd startet – oder ab Goldau/Weggis ins autofreie Rigi Kaltbad hinauf, wo Familien im 35 °C warmen Aussenpool von Mario Botta direkt auf die verschneiten Alpengipfel blicken.',
      tip: 'Badesachen und leichte Mikrofasertücher gleich mit in den Winterrucksack packen – das Dampfbad an der frischen Bergluft mit Blick auf den Vierwaldstättersee lieben auch Kinder. Foto © SchweizMobil.'
    },
    {
      rank: 14,
      name: 'Madrisa-Land Kinder-Schneepark (Klosters, Graubünden)',
      badge: '❄️ Winter · ~1 Std. 35 Fahrt · Top-Schneepark der Schweiz',
      location: 'Vierspurige Autobahn A3 & A13 bis Landquart → Prättigauerstrasse → Parkplatz Madrisa-Bahn (Madrisastrasse 7, 7252 Klosters Dorf)',
      hikeId: 'hike-sm-winterhike-243-0',
      imageUrl: '/images/driving/drive_winter_4_madrisa_klosters.jpg',
      summary: 'Fast die gesamte Strecke ab Zürich führt entspannt über die vierspurige Autobahn bis Landquart und weiter durchs gut ausgebaute Prättigau nach Klosters Dorf. Stufenlose Gondeln bringen Familien samt Kinderwagen hinauf ins sonnige Madrisa-Land auf 1\'887 Metern – den wohl vielseitigsten Schweizer Winter-Erlebnispark für Kinder mit vier überdachten Zauberteppichen, eigener Snowtubing-Bahn, Schnee-Hüpfburgen und aussichtsreichen Winterwanderwegen.',
      tip: 'Nicht-skifahrende Eltern oder Grosseltern lösen das vergünstigte Fussgänger- & Madrisa-Land-Ticket und haben von der Sonnenterrasse der Madrisa-Alp den gesamten Kinderpark im Blick. Foto © Jakob Etter / SchweizMobil.'
    },
    {
      rank: 15,
      name: 'Braunwald – Autofreies Wintermärchen (Kanton Glarus)',
      badge: '❄️ Winter · ~1 Std. 10 Fahrt · Sonnige 3 km Schlittelpiste',
      location: 'A3 Süd bis Niederurnen → flache Talstrasse bis Parkhaus Braunwaldbahn (Stachelbergstrasse 2, 8783 Linthal)',
      hikeId: 'hike-sm-sledge-621-0',
      imageUrl: '/images/driving/drive_winter_5_braunwald_winter.jpg',
      summary: 'Winterzauber ganz ohne schneebedeckte Passstrassen: Man fährt komplett flach durchs Glarner Haupttal ins gedeckte Parkhaus direkt an der Talstation Linthal und schwebt in 7 Minuten mit der Standseilbahn auf die autofreie Sonnenterrasse Braunwald (1\'250 m). Oben klingeln Pferdeschlitten durch die verschneiten Dorfwege, und die breite, familienfreundliche 3-Kilometer-Schlittelpiste von Grotzenbüel nach Hüttenberg gleitet vor der gewaltigen Kulisse des Tödi-Massivs ins Tal.',
      tip: 'Kleinere Kinder von 2 bis 6 Jahren lieben zudem das kostenlose Kinderland Hüttenberg direkt nahe der Bergstation. Foto © Nadine Philippi / SchweizMobil.'
    }
  ],
  internalLinks: [
    { href: '/de/blog/ausfluege-kinder-zuerich-schlechtwetter', label: '28 Schlechtwetter-Ausflüge in Zürich' },
    { href: '/de/blog/thermalbaeder-mineralbaeder-familien-schweiz', label: '10 beste Thermalbäder für Familien' },
    { href: '/de/blog/beste-weihnachtsmaerkte-schweiz-fuer-familien', label: '10 schönste Weihnachtsmärkte für Kinder' },
    { href: '/', label: 'Interaktive Karte & Live-Wetter' }
  ]
};

// Replace if already present, otherwise append
function upsert(post) {
  const idx = blogs.findIndex(b => b.slug === post.slug);
  if (idx >= 0) blogs[idx] = post;
  else blogs.push(post);
}

upsert(drivingEn);
upsert(drivingDe);

const out = 'const BLOG_POSTS = ' + JSON.stringify(blogs, null, 2) + ';\n\nmodule.exports = BLOG_POSTS;\n';
fs.writeFileSync(blogPostsPath, out, 'utf8');
console.log(`Updated blog_posts.js — total blog posts: ${blogs.length}`);
