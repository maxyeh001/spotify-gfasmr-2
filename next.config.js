/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return {
      beforeFiles: [
        // Pre-rendered artist pages: serve the static SEO page at /u/<slug>
        // when one exists (top 100 per side). NSFW host first, then main host.
        { source: "/u/:slug(agreatview|aprilw9|aster_4|bella-lune|birdland|blonde_bimbo_brianna|bmbnvx00|buckanow|calia|chuwa|cleonight|coastalkestral_725|cosmicvice|coy_and_carbonated|critterspeaks|cryptic_spunk|cyalith|dankmagiciangrill|depraveddescent|dickfingerdyke|dudethatslewdasmr|fromyourmouth|garden_slumber|gooneraudiolabs|hearteyesforever|honeyvulture|iris1891|ivywilde|juri_charm|kara-chameleon|katie-in-august|kinkyshibby|kitty_catt_|kokichisdomme|lamiacy|lewdlexi|littlequietthing25|lolabites|lookingformybluesky|luckycatsfoot|lurkydip|m0mmyl0vesy0u|mamayunya|miss_honey_bun|missglitchy|misslofn|mommysammys|moonjipsie|mothinhaler|muffinsmuffins|mysteriouswifey|mysticmommy|necronoirevt|nicer_sprites|nicersprites|notguiltyjustbad|ohshebops|oliviablaire|pickyourpoisonaudios|pippits_gwa|pleasurewithpenelope|poisonedsugarpill|poisoniveh|pompompuppy|praise_moth|princessamiaudios|princessdulci|princesssnusnu2|purple-juice|queencocokimmie|ria-llyboredasmr|ruthieren|sassmastah77|self_made_woman|serenetangerine|sexuallyspecific|shadowobsidian|shegetsherlix|shewantstomoove|singmypraise|sleepyeepygworl|smutgrrl|southgyal|sprinkleva|strawberry-ahegao|submrs|summerbunny|superhappydeathsquad|svapsvap|tarkustrooper|teacupaudiocontent|the_nurse_audio|thesultrykittyaudios|thousandhunny|trinity_x|venusdevelours|voxerotica|weirdnum3ers|youronlynora)", has: [{ type: "host", value: "nsfw.girlfriendasmr.com" }], destination: "/assets/u-nsfw/:slug.html" },
        { source: "/u/:slug(4_my_eyes_only|acerider85|addicted2unow|agent_eff|agreatview|annabanana2203|arrabell|bella-lune|blonde_bimbo_brianna|bmbnvx00|boredbaker|chris_anthemum_audio|chuwa|cinnamorollbab|clemwhispers|cleomepatrava|critterspeaks|cryptic_spunk|cyalith|daddys_little_kitten|dankmagiciangrill|darlingmollie|depraveddescent|dreams_of_peaches|dudethatslewdasmr|evanescent_blush|evans_voice|frantasies|goddesssoft|iplaythelarynx|iris1891|ivywilde|jassylazymoo|juniperandsilk|jyaudios|kinkyshibby|kitty_catt_|kittycait|klover_talks|ladyjenniferal|lamiacy|lenaloveslilacs|letsgetflirty|lewdlexi|littlebardofhope|lolabites|lookingformybluesky|luckycatsfoot|lunarhiccups|lurkydip|mamayunya|mileenamachina|missglitchy|misslofn|misssweetie|mistressazralynn|momentsofivy|mommysummerva|moonjipsie|mothinhaler|muffinsmuffins|mysticmommy|nekado-wants-to-play|ohshelly|oo0oobarracuda|oopsmadi1999|pleasurewithpenelope|pompompuppy|princess_lil|princessamiaudios|princessdulci|queencocokimmie|r0tt3nl1ttl3b1tch|ruthieren|sassmastah77|sennasayshi|sensualina|sexuallyspecific|shadowobsidian|shewantstomoove|singmypraise|smutgrrl|softlygf|sprinkleva|summerbunny|superhappydeathsquad|tarkustrooper|teacupaudiocontent|teal1818|the_nurse_audio|thegentledomme|thesultrykittyaudios|trinity_x|venusdevelours|voxerotica|weirdnum3ers|willowtalk|youronlynora|yoursoledesire)", destination: "/assets/u/:slug.html" },
        // Serve the Simple Spotify static site at the root URL.
        { source: "/", destination: "/index.html" },
        // Share links: /u/<artist-slug> (and ?track=...) open the same page,
        // which deep-links to that artist / track on load.
        { source: "/u/:slug", destination: "/index.html" },
        // Track links: /u/<artist-slug>/audio (and ?track=...) open the same page.
        { source: "/u/:slug/audio", destination: "/index.html" },
        // Blog: real separate pages at /blog and /blog/<post-slug>.
        { source: "/blog", destination: "/assets/blog/index.html" },
        { source: "/blog/:slug", destination: "/assets/blog/:slug.html" },
      ],
    };
  },
};

module.exports = nextConfig;
