window.PROFILE_DATA = {
    document: {
        title: "Profile | Dev by Duylam | ඞ | ",
        titleMarquee: true,
        titleSpeedMs: 260,
        icon: "avt.png",
        background: "background.gif",
        backgroundOptimized: "background.webp",
        backgroundPoster: "background-poster.webp",
        backgroundVideo: ""
    },

    intro: {
        ariaLabel: "Dylanz personal space",
        topLabel: "Profile",
        brand: "DYLANZ",
        bottomLabel: "Personal Space",
        footer: "DEV BY Dylanz"
    },

    profile: {
        avatar: "avt.png",
        avatarHint: "Click thử xem! ✨",
        name: "Duy Lâm - Dylanz",
        introLines: [
            "Yo, xin chào! Tôi là Dylanz tên đầy đủ là Lưu Duy Lâm, đây là profile tôi tự tạo. Tôi đã học các ngôn ngữ lập trình Python, Java, C++.... mới đây thêm HTML và bây giờ tôi đang cố học thêm... Tiếng Anh =)))"
        ],
        location: "Phú Thọ (Vĩnh Phúc cũ)",
        artistLabel: "Dev by me"
    },

    viewCounter: {
        enabled: true,
        endpoint: "/api/view",
        label: "Lượt xem duy nhất"
    },

    likeButton: {
        enabled: true,
        endpoint: "/api/like",
        label: "Like"
    },

    discord: {
        enabled: true,
        profileEndpoint: "/api/discord/profile",
        loginEndpoint: "/api/discord/login",
        refreshMs: 60000,
        showConnectButton: true,
        spotifyIcon: "https://open.spotifycdn.com/cdn/images/favicon32.b64ecc03.png",
        profileEffect: {
            enabled: true,
            name: "Fishing Village (Làng Chài)",
            layers: [
                {
                    src: "https://cdn.discordapp.com/assets/content/601b0c9add9f16733efc49b8efec089e9d4f8a9a7a2951219fb4462fa05aa472",
                    startMs: 0,
                    durationMs: 9083,
                    loop: false,
                    zIndex: 100,
                    opacity: 0.92
                },
                {
                    src: "https://cdn.discordapp.com/assets/content/6a04b6c7bef602c0b9faaf4efa7f8a195ed512c016fe2cd04449c43c131b2041",
                    startMs: 11000,
                    durationMs: 6000,
                    loopDelayMs: 4500,
                    loop: true,
                    zIndex: 101,
                    opacity: 0.88
                },
                {
                    src: "https://cdn.discordapp.com/assets/content/3cf8db204dd62ee650d810caea3120b725f2afd531b406349f472b1487fc6e12",
                    startMs: 9000,
                    durationMs: 6000,
                    loopDelayMs: 0,
                    loop: true,
                    zIndex: 102,
                    opacity: 0.88
                }
            ]
        },
        extraBadges: [
            { id: "account_age", label: "Account Age: Redwood (6 Years)", imageUrl: "https://cdn.discordapp.com/assets/content/6b0f2ed5be272942eeabea3a0289027d164c7b1ce6a76166d1c928a57db762c5.svg" },
            { id: "game_time", label: "Game Time: Unshakeable", imageUrl: "https://cdn.discordapp.com/assets/content/2bddcbc9f9959dab805eb7196c8112ce9dc68b09766c8193ab499b1870e44ac7.svg" },
            { id: "game_variety", label: "Game Variety: Universalist", imageUrl: "https://cdn.discordapp.com/assets/content/fcc34d343451505c642f3397cec2669a2de3a4a410fb968f794b3a1a0dcd1728.svg" },
            { id: "originally_known_as", label: "Originally Known As", imageUrl: "https://cdn.discordapp.com/badge-icons/6de6d34650760ba5551a79732e98ed60.png" },
            { id: "last_meadow_online", label: "Last Meadow Online", imageUrl: "badges/last-meadow-online.png" },
            { id: "nitro", label: "Nitro", imageUrl: "https://cdn.discordapp.com/assets/content/f61ddf640d11d9bdfaf9de265eb862edf28986b659e545f293b54adf229433af.svg" },
            { id: "bravery", label: "HypeSquad Bravery", imageUrl: "https://cdn.discordapp.com/badge-icons/8a88d63823d8a71cd5e390baa45efa02.png" },
            { id: "orbs_apprentice", label: "Orbs Apprentice", imageUrl: "https://cdn.discordapp.com/assets/content/615334270467aa3d5adc86cc67efee89f8380a87b945a96e89ec2eb37c27993d.png" },
            { id: "completed_quest", label: "Completed a Quest", imageUrl: "https://cdn.discordapp.com/badge-icons/7d9ae358c8c5e118768335dbe68b4fb8.png" },
            { id: "streaming", label: "Streaming: Newcomer", imageUrl: "https://cdn.discordapp.com/assets/content/c56b451e3bf04181182c2529e9bd3659e569ea80f582858090007f0752401b38.svg" }
        ]
    },

    secretLetter: {
        title: "ACCESS GRANTED",
        subtitle: "",
        codeLines: [
            "const nguoiMoDuocThu = 'bạn';",
            "const loiCamOn = 'cảm ơn vì đã đi tới tận đây';",
            "const secret = await fetch('/api/secret-link');",
            "if (heart.isTrusted(nguoiMoDuocThu)) {",
            "    paper.slideOut();",
            "    openHiddenLink(secret);",
            "}"
        ],
        envelopeTokens: [
            "to: trusted.visitor",
            "from: hidden.server",
            "await secret.link()",
            "if (open) slide()",
            "return heart;",
            "=> thankYou",
            "</>",
            "0xLOVE",
            "paper.push()",
            "class Letter {}",
            "secret.link()",
            "try { believe(); }",
            "openHiddenLink()",
            "while(true) remember();",
            "export default you",
            "Promise.resolve(us)"
        ],
        paperTitle: "Cảm ơn bạn",
        paperLines: [
            "Cảm ơn vì đã trả lời đúng cả 10 câu. Xuất sắc!",
            ".",
            "Bạn ơi tôi mà biết bạn là ai thì tôi quý bạn vcl."
        ],
        paperHint: "Bấm vào phong thư để kéo tờ giấy ra.",
        linkLabel: "Mở đường link bí mật",
        unlockEndpoint: "/api/secret-unlock",
        linkEndpoint: "/api/secret-link"
    },

    zoomBio: {
        title: "Lưu Duy Lâm",
        subtitle: "@Dylanz | Developer & Creator",
        items: [
            { icon: "fa-solid fa-code", text: "Python, Node.js, C++, HTML/CSS" },
            { icon: "fa-solid fa-gamepad", text: "TFT, Wild Rift, Minecraft, league of legends" },
            { icon: "fa-solid fa-heart-pulse", text: "Calisthenics & Fitness" },
            { icon: "fa-solid fa-pen-nib", text: "Tản văn & Thơ" }
        ]
    },

    socials: [
        { label: "Discord", type: "discord", url: "https://discord.gg/8XZ9zpR3V7", icon: "fab fa-discord" },
        { label: "Facebook", type: "facebook", url: "https://www.facebook.com/F.Duylam", icon: "fab fa-facebook-f" },
        { label: "TikTok", type: "tiktok", url: "https://www.tiktok.com/@ldlam_", icon: "fab fa-tiktok" },
        { label: "Gmail", type: "gmail", url: "https://mail.google.com/mail/?view=cm&fs=1&to=luuduylam29@gmail.com", icon: "fa-solid fa-envelope" },
        { label: "GitHub", type: "github", url: "https://github.com/newdylanz29-web", icon: "fab fa-github" }
    ],

    secret: {
        modalTitle: "RESTRICTED AREA",
        modalSubtitle: "Xem bạn có xứng đáng để xem phần chìm của tôi không nhé.",
        buttonEyebrow: "Restricted",
        buttonLabel: "Area",
        bestFriendTargetEncoded: "bHV1IHRoaSBtYW4gbmhp",
        hashes: {
            q1: ["5569fee58852767e54549a63c670a7b9239373162057ab9cfa115cbd7c8e0312"],
            q2: ["cfccfcdeb2a5022c816b8c3e50353698c6994a2a7bea4b8ea6aef2fe56880f22", "4f9db7f8e5068a3ed09c4bdf2ddd980a290126b497155aba1b4a385622d13144"],
            q3: ["edb945ceb76842650f31c6a9aca3738c8b279d26215c172000dbb359d1122565", "9fe5e0a43712f05785002103cfac2add80771a19d76f2c562633f65375ea5581", "2a043f367b9f0b049e6058c73f48e6ddcb18817643ee2670e9723b549cf92522", "bf81d5020b8144437d0264d3d4d6299efcdd0eceae863dd38d7bb3aaaf65b910", "51945df720a5a6e216939c07a49713aa1745b28c88a901548d3c499fc34a7057", "13bbbbfaaf34c58eb5865c9dd5a14f2a5f90574f2d71836d80e665fc2a534182", "99dd7c430a2df2a02d96a037c69e993b9ade9986bbcfb365db5f3e4b48f55a02", "1adb9cc750c4b720ab417abb40cb764bb123db073305311e646821a9883871fd", "df224bb7fbd8007a594eff43282bd9f20bc81e068ca0f51dc3b5bda7c6b6bfd0", "b2b8ae9ffb956e2b14cce0c2e19700ac2d9b6734f2901c3cc4d53bc0e53b7f6c"],
            q4: [
                ["6ca5cab77e702c787b4c14b3d3bf26bad43da606be6eed04ab0b9720120ae081", "834c3f2a14761344390c63cd617290a7e788def05f64f34e61670eba5d2a8c81", "8517b64a7dfada982abdf62810e1c248d645151dc3d2352075c5cad87b3a2221"],
                ["09fc4d396def2851157d5a4dc35f7e86f56c079a7a95c3365f14d368f4c23454", "d6a72360eeb5ee83ad84df5da11791b59f9b26a295165a7a44719a6e3fcbd4fe"],
                ["59a4432dd23c905b15cdbec9f74a19330b9120e7672add44930595e6fa106243", "8db8074f03421353e962756839c036480f498141e07c7af8cfeb6b36cc59e562", "0209442e115ad7bc79fd281d91423a86b619e3c711fe574b7cc198d2e3c461c4"],
                ["5694d08a2e53ffcae0c3103e5ad6f6076abd960eb1f8a56577040bc1028f702b", "4f1d5073699e13bec20d5ad5e61ddfd4d06fd8e35fc5e4d5260eb72a968aa009", "ef260e9aa3c673af240d17a2660480361a8e081d1ffeca2a5ed0e3219fc18567", "9623c1ece5cf9eac8c087030d2c4be5747556cf40920ebfeba1fcc0cc976f123"],
                ["3524a999125607cc498c6d0300828b0fe9ee90ca7bda75eb3eabd9133fa9a994", "ff460cf152ea8401e167a3305e73d0665154452c988abaf46fece3035bf55b09", "cde48537ca2c28084ff560826d0e6388b7c57a51497a6cb56f397289e52ff41b"]
            ],
            q5: ["4b2f2ae302905c6447f8b59844490cb8e072e8f90aba9bbf7785cea9ca2a4207", "57cd5be2dda0570e03573bd0bc3f22b2ceb0d9e3100c935bcfa4d3b53d5e45ba"],
            q6: ["e32939b51a3293028fd1d006c292986c112bab965fa05c1f1ecd44778d1d310e", "b56c86c27bd9d6584c882b96f062e67fd134f2020cb72926098799ce07a5f4a0"],
            q7: ["fe1a5594ccefa1f31b4439e4c6f07ad6207baa509c3f48d1873225c96f789500", "145a97f9907d27b2d76b4eb3f57ed0b1a8843f08ed82355462ff4bc50d4849d3"],
            q8: ["e18431606a21fa92d44f11e8a4fa870426d8c9f07803ec17526989ad95720435", "944100e1bc02d93179470af95e21cbfea0ed616d73d7bbb6d3c3c9a70edf4783", "6830bb9bc596968ce79c91a50963b3b9d9838bc2c4dcc8af5c19646a60faf6ac"],
            q9: ["d510ce394c546e3d2de98b97dff4b13854a46bc5f67a339be1a69aaf064bf965", "5cabcb094df62bf5ee3916c50a758cc8024a0019ae5701efb6893d92383c84b3", "d56d0ff69b62792a00a361fbf6e02e2a634a7a8da1c3e49d59e71e0f19c27875", "83116acf18e4dc4414762f584ff43d9979ff2c2b0e9e48fbc97b21e23d7004ec", "0e98cc0b1589b955ff17cd30084aafa0b0d2248fa64b1335bac484f39857ec04"],
            q10: ["6f32ebbc1ee9cf3867df5f86f071ee147c6190ac7bfd88330fd8996a0abb512e", "0760f5999d428fab8983aca04b7529924f838e952f11630ce30f1ff764047c5b"]
        },
        questions: [
            { question: "1/10 - Ngày tháng năm sinh của Duy Lâm?", placeholders: ["Nhập ngày / tháng / năm"], validator: "birthDate", error: "Sai rồi. Hãy thử lại." },
            { question: "2/10 - Tên gọi ở nhà của tôi là gì?", placeholders: ["Nhập tên gọi ở nhà"], validator: "homeName", error: "Chưa đúng rồi. Hãy thử lại." },
            { question: "3/10 - Thể loại nhạc mà tôi yêu thích là gì?", placeholders: ["Nhập thể loại nhạc"], validator: "musicTaste", error: "Chưa đúng rồi. Hãy thử lại." },
            { question: "4/10 - Sở thích của tôi là gì? Trả lời ít nhất 2 ý đúng.", placeholders: ["Sở thích thứ 1", "Sở thích thứ 2"], validator: "hobbies", error: "Câu này cần ít nhất 2 ý đúng." },
            { question: "5/10 - Tên thật của người bạn thân nhất của tôi?", placeholders: ["Nhập đầy đủ họ tên"], validator: "bestFriend", error: "Chưa đúng người rồi. Hãy nhập đầy đủ họ tên nhé!" },
            { question: "6/10 - Loài động vật Duy Lâm thích?", placeholders: ["Nhập loài động vật"], validator: "favAnimal", error: "Chưa đúng rồi. Hãy thử lại." },
            { question: "7/10 - Tên thôn nơi tôi được sinh ra?", placeholders: ["Nhập tên thôn"], validator: "birthVillage", error: "Chưa đúng rồi. Hãy thử lại." },
            { question: "8/10 - Thứ tôi ghét nhất là gì?", placeholders: ["Nhập câu trả lời"], validator: "mostHated", error: "Chưa đúng rồi. Hãy thử lại." },
            { question: "9/10 - Quốc gia mà tôi muốn đến nhất một lần trong đời?", placeholders: ["Nhập tên quốc gia"], validator: "dreamCountry", error: "Chưa đúng rồi. Hãy thử lại." },
            { question: "10/10 - Môn học mà tôi chán nhất?", placeholders: ["Nhập môn học"], validator: "boringSubject", error: "Chưa đúng rồi. Hãy thử lại." }
        ]
    },

    oneko: {
        size: 32,
        scale: 1.35,
        speed: 10,
        stopDistance: 48,
        frameMs: 100,
        bubbleTime: 2600,
        returnDelay: 30000,
        phrases: ["Click vô tui làm gì", "Meow~", "Không được chọc tui", "Meow~", "Bạn có bị điếc không?", "😡😡🤬💢","Tui cắn đấy nghen 😡💢","Bạn thật là khó bảo"]
    },

    effects: {
        enchantTexts: ["✦ MAGIC ✦", "+XP", "ENCHANT", "CRIT!", "+MANA", "RARE!", "✧ POWER ✧"],
        enchantColors: ["#b06cff", "#7d5cff", "#59d8ff", "#fff06a", "#ffffff", "#55ff8a"],
        auroraBands: [
            { y: 0.25, color1: [100, 220, 180], color2: [80, 140, 255], speed: 0.0008 },
            { y: 0.35, color1: [160, 100, 255], color2: [100, 200, 200], speed: 0.0012 },
            { y: 0.18, color1: [60, 180, 255], color2: [120, 255, 180], speed: 0.0006 }
        ],
        settings: [
            { key: "christmasTheme", label: "Chủ đề Giáng sinh" },
            { key: "frostGlass", label: "Kính mờ sương (lau được)" },
            { key: "profileEffect", label: "Hiệu ứng hồ sơ Làng Chài" },
            { key: "cardPet", label: "Pet tương tác (6 nhân vật)" },
            { key: "aurora", label: "Aurora nền" },
            { key: "lightning", label: "Sấm chớp" },
            { key: "particles", label: "Hiệu ứng khi click" },
            { key: "oneko", label: "Pet mèo chạy theo chuột" },
            { key: "lightBackground", label: "Ảnh nền nhẹ" },
            { key: "typing", label: "Gõ chữ tên" },
            { key: "musicAnimations", label: "Animation nhạc" },
            { key: "introAnimations", label: "Animation màn mở đầu" },
            { key: "letterAnimations", label: "Animation bức thư bí mật" }
        ]
    },

    songs: [
        { name: "Đường tôi chở em về - Bùi Trường Linh", src: "music/music.mp3", img: "musicpt/musicpt.png" },
        { name: "Tiny love - Thịnh Suy", src: "music/music2.mp3", img: "musicpt/musicpt2.png" },
        { name: "3107 - W/n ft. Nâu, Duongg", src: "music/music3.mp3", img: "musicpt/musicpt3.png" },
        { name: "So Well (Ver mới) - Ân Ngờ", src: "music/music4.mp3", img: "musicpt/musicpt4.png" },
        { name: "Váy hoa nhí - Minh Châu", src: "music/music5.mp3", img: "musicpt/musicpt5.png" },
        { name: "Hngle - KHÔNG BUÔNG ft. Ari", src: "music/music6.mp3", img: "musicpt/musicpt6.png" }
    ]
};
