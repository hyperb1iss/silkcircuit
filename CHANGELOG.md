# Changelog

## [2.3.1](https://github.com/hyperb1iss/silkcircuit/compare/v2.3.0...v2.3.1) (2026-12-24)


### Bug Fixes

* **extras:** keep invalid code visible in bat and delta ([92815e6](https://github.com/hyperb1iss/silkcircuit/commit/92815e61586fac097a24c2c160940142a7cdb141))
* **extras:** lift the folder and branch text in the prompt ([27cc81d](https://github.com/hyperb1iss/silkcircuit/commit/27cc81db14aa68b22665c3df5ca9bbe1681c8bf6))
* **extras:** make changed words readable in delta ([ffa491f](https://github.com/hyperb1iss/silkcircuit/commit/ffa491f63c5fe826e8a412593b471f0f1d91a50e))
* **extras:** put the status line's git colors on pills ([8d55a8e](https://github.com/hyperb1iss/silkcircuit/commit/8d55a8e24c145a14afc89603f73e44547f5d18b4))
* **extras:** use a readable gray for line numbers and hints ([f36dd23](https://github.com/hyperb1iss/silkcircuit/commit/f36dd2351403831bad210a96c38dcb6c4c40fa93))
* **lualine:** give neighbouring sections different colors ([f914488](https://github.com/hyperb1iss/silkcircuit/commit/f91448817159ffa25c5eb8209c988b26d681dbaf))
* **palette:** bring every terminal text color up to 4.5:1 ([b97cf9e](https://github.com/hyperb1iss/silkcircuit/commit/b97cf9ef172280bf412bf9a621727349fde165e5))
* **shots:** ask bat for line numbers in the fzf preview ([1dd2397](https://github.com/hyperb1iss/silkcircuit/commit/1dd2397fd8639fd091bbe60fd4df29e29d761bc7))
* **shots:** draw text in the color a terminal would ([24623d5](https://github.com/hyperb1iss/silkcircuit/commit/24623d5591d241b124112214b810045df7910e0e))
* **shots:** give every full run the same clean repository ([ce2fecb](https://github.com/hyperb1iss/silkcircuit/commit/ce2fecb85a4f9bcefa930147128c532ceeb28c90))


### Documentation

* **assets:** retake the shots that drew the wrong colors ([a644f0b](https://github.com/hyperb1iss/silkcircuit/commit/a644f0bccaf6bd3070bb1ac2efbc3ffb26b51c7e))

## [2.3.0](https://github.com/hyperb1iss/silkcircuit/compare/v2.2.0...v2.3.0) (2026-12-22)


### Features

* **starship:** name the prompt colors in a palette table ([d22067a](https://github.com/hyperb1iss/silkcircuit/commit/d22067adf41f0013cda55a2a08399226273f6d4d))


### Bug Fixes

* **astronvim:** import AstroCommunity before its packs ([a5a562c](https://github.com/hyperb1iss/silkcircuit/commit/a5a562c5c3e8c9b877daf740b3f4e0d5f3d6c7e1))
* **commands:** accept a trailing comment or another command ([964dd11](https://github.com/hyperb1iss/silkcircuit/commit/964dd11cfee027140e097605db4288915667bf8c))
* **ghostty:** use the accent hover color for hovered tabs ([09dde89](https://github.com/hyperb1iss/silkcircuit/commit/09dde8945049aa9f5d9fd04d28aaf2baa3231249))
* **glow:** keep text readable on Dawn ([5ee8a5d](https://github.com/hyperb1iss/silkcircuit/commit/5ee8a5df99e9bc8da48d7d2a415ed96a6b8a1d62))
* **installer:** hold the lsd, Git and VS Code steps to the same rules ([29cd19a](https://github.com/hyperb1iss/silkcircuit/commit/29cd19a52dbceb24c737b4c2f8c1b8861e0c73ea))
* **installer:** leave a k9s config in a dotfiles repo alone ([#33](https://github.com/hyperb1iss/silkcircuit/issues/33)) ([bcb7be6](https://github.com/hyperb1iss/silkcircuit/commit/bcb7be63d20717a5ec53590882664c3ff7055be2))
* **installer:** leave AstroNvim's statusline alone ([93fe4da](https://github.com/hyperb1iss/silkcircuit/commit/93fe4da22b4104a5a908be4e34d7e13eb07aafc7))
* **installer:** let VS Code install its own extension ([7824b02](https://github.com/hyperb1iss/silkcircuit/commit/7824b028c5d94bd61b428f84e8b9d39a88576aba))
* **installer:** put themes where each tool looks for them ([c09020c](https://github.com/hyperb1iss/silkcircuit/commit/c09020c9f7fc788f72fbbd3ec9b24b91a2e133bd))
* **installer:** read paths with accents from tools on Windows ([ba7f502](https://github.com/hyperb1iss/silkcircuit/commit/ba7f502fd43c2d1bb629a214ededcdb7eea6a4fb))
* **installer:** treat linked configs the same way on every platform ([#31](https://github.com/hyperb1iss/silkcircuit/issues/31)) ([424a6e3](https://github.com/hyperb1iss/silkcircuit/commit/424a6e39817ead768af8300e136a935b9516e0ec))
* **integrations:** make indent guides visible ([92088dd](https://github.com/hyperb1iss/silkcircuit/commit/92088ddb4adab76cc7083a083fac458bd075414f))
* **palette:** make selections and diffs readable in every variant ([#29](https://github.com/hyperb1iss/silkcircuit/issues/29)) ([a3ef9f2](https://github.com/hyperb1iss/silkcircuit/commit/a3ef9f2379bdfd90175279bbce615818ca22c405))
* **preferences:** create the data directory before saving ([214d404](https://github.com/hyperb1iss/silkcircuit/commit/214d404600ff0a418d81c1d0c14dfb51a923ec70))
* **theme:** let on_highlights override plugin groups ([954951c](https://github.com/hyperb1iss/silkcircuit/commit/954951c6d6ab690d4a16bf5f22c6c3295f7e457f))
* **theme:** make lualine and Octo labels readable ([90b6712](https://github.com/hyperb1iss/silkcircuit/commit/90b67121d64dd3d47bb550c3cdfd3d1b93d893f5))
* **theme:** put the completion menu on the float surface ([0369335](https://github.com/hyperb1iss/silkcircuit/commit/0369335ea2e0e4c7049be46f745f28048e452e59))
* **vscode:** paint control flow purple like every other keyword ([43186da](https://github.com/hyperb1iss/silkcircuit/commit/43186da1eeb1a0297ea4f8ef9c87acb778af08a8))


### Performance

* **installer:** stop following a link that loops at once ([16646ad](https://github.com/hyperb1iss/silkcircuit/commit/16646add6755f36b1c03fc958e77f54ff9c623a3))


### Documentation

* **assets:** retake every screenshot on the current theme ([440c8e3](https://github.com/hyperb1iss/silkcircuit/commit/440c8e31c13649667e65fea0c035521ccbc6c583))
* check every page against the code and fix what was wrong ([74f5c35](https://github.com/hyperb1iss/silkcircuit/commit/74f5c35089e05f21c96fcfa1450eb0a469ca0a9a))
* **chrome:** correct the install notes in the generated CSS ([dd386a1](https://github.com/hyperb1iss/silkcircuit/commit/dd386a1d6459abf252e1d71c220a0aa1193452b2))
* **site:** draw the site in SilkCircuit's own colors ([98f63bb](https://github.com/hyperb1iss/silkcircuit/commit/98f63bb3fed22eec09c3691d1ced46547f4b28b5))
* **site:** round the logo so it is not a black box in light mode ([5419f7e](https://github.com/hyperb1iss/silkcircuit/commit/5419f7e8f39f491f4b55b808ca7c03c7bd909330))
* **vibrant:** describe the variant by what it is ([1b87020](https://github.com/hyperb1iss/silkcircuit/commit/1b87020160c51cdcd77b3a8bb05d71c2aefe360d))
* **vscode:** replace the marketplace screenshots ([53d6896](https://github.com/hyperb1iss/silkcircuit/commit/53d68965f32be0ae46d13ebe5d5902aa4d345ba3))

## [2.2.0](https://github.com/hyperb1iss/silkcircuit/compare/v2.1.0...v2.2.0) (2026-09-16)


### Features

* **helix:** paint the statusline and bufferline like heirline ([#27](https://github.com/hyperb1iss/silkcircuit/issues/27)) ([f22148a](https://github.com/hyperb1iss/silkcircuit/commit/f22148a16eb2a62bb6e30b5747a97f7ac3a2745a))


### Documentation

* add Helix screenshots to the gallery and the Helix page ([#26](https://github.com/hyperb1iss/silkcircuit/issues/26)) ([4f5ae00](https://github.com/hyperb1iss/silkcircuit/commit/4f5ae00334a8961e4e9a2f3748af95a34f484bbf))

## [2.1.0](https://github.com/hyperb1iss/silkcircuit/compare/v2.0.0...v2.1.0) (2026-09-14)


### Features

* **extra:** generate Herdr themes ([efc46d0](https://github.com/hyperb1iss/silkcircuit/commit/efc46d07f0383269855c73af43da0fa041538aad))
* **extras:** add the Claude Code status line target ([a09e39c](https://github.com/hyperb1iss/silkcircuit/commit/a09e39c0973af150868a9712390f07f2cd258908))
* **install:** install the Claude Code status line ([cad4be5](https://github.com/hyperb1iss/silkcircuit/commit/cad4be5123b700e1416cc7fd9b278ecdd99468fb))
* **starship:** drop language version segments from the prompt ([35bc36b](https://github.com/hyperb1iss/silkcircuit/commit/35bc36bbe01baead5b282321c5b81ed78b7e43cf))


### Bug Fixes

* **astronvim:** give the heirline tabline a dark active surface ([ff7a658](https://github.com/hyperb1iss/silkcircuit/commit/ff7a6586d0b8cf71ba671acff2de25d8ede46d52))
* **astronvim:** keep MAX EFFECT statusline text readable on section colors ([bbc6a2e](https://github.com/hyperb1iss/silkcircuit/commit/bbc6a2e32765008f7eb07a3044e3b60304f2dd43))
* **claude:** keep hot status line readings on a dark pill ([#25](https://github.com/hyperb1iss/silkcircuit/issues/25)) ([6c97d71](https://github.com/hyperb1iss/silkcircuit/commit/6c97d71d801bd7224fd0054f0016c14cc3c094d6))
* **claude:** read nested JSON objects regardless of key order ([#24](https://github.com/hyperb1iss/silkcircuit/issues/24)) ([f0be29b](https://github.com/hyperb1iss/silkcircuit/commit/f0be29bc7212acc9e45429f1514316b97324da1f))
* **extras:** harden the status line against the verifier's findings ([6806761](https://github.com/hyperb1iss/silkcircuit/commit/68067614fa6a3e511c525f4415601655bd1afbcb))
* **git:** color the log subject, not the body ([03be4a3](https://github.com/hyperb1iss/silkcircuit/commit/03be4a3ff82baa0454e5f2d74b8a420050881700))
* **git:** paint the log hash line purple and keep decorate colors ([70482d6](https://github.com/hyperb1iss/silkcircuit/commit/70482d646b83db4b7ba90a14f349e018b8cff1e0))
* **install:** detect gdircolors and swap stale git includes ([#23](https://github.com/hyperb1iss/silkcircuit/issues/23)) ([5abbfab](https://github.com/hyperb1iss/silkcircuit/commit/5abbfabf246a9ba95a632eca5b24dab6807e40b8))
* **starship:** derive every variant's prompt from the neon ramp ([cd54295](https://github.com/hyperb1iss/silkcircuit/commit/cd542958423bfbc5798f1822c326d50687651eed))
* **starship:** give each dark variant its own purple ramp ([029596a](https://github.com/hyperb1iss/silkcircuit/commit/029596a4fc65af9fcf25c29f8a5e9233d82c3daa))


### Refactors

* **extras:** share the Starship prompt ramp through a prompt module ([3b16e0d](https://github.com/hyperb1iss/silkcircuit/commit/3b16e0d9b224d391173ce06ef3a99d63225dc678))


### Documentation

* add the Claude Code status line page ([ca0c75c](https://github.com/hyperb1iss/silkcircuit/commit/ca0c75c20df358efafcac2cf18336b20d684395c))

## [2.0.0](https://github.com/hyperb1iss/silkcircuit/compare/v1.0.2...v2.0.0) (2026-09-02)


### Features

* accent-line tab contrast with toolbar/frame images ([7ae68aa](https://github.com/hyperb1iss/silkcircuit/commit/7ae68aae3b7da47740c5801113c2033053234029))
* add 'electric meets elegant' tagline to all descriptions ([265b866](https://github.com/hyperb1iss/silkcircuit/commit/265b86692b92278fc63fe0e249181cb2e1d86190))
* add Chrome Web Store descriptions for all 5 variants ([98650d6](https://github.com/hyperb1iss/silkcircuit/commit/98650d6f456dabd99b332eb507c3863430927e57))
* add chrome-package target and gitignore zips ([63b64ec](https://github.com/hyperb1iss/silkcircuit/commit/63b64ecb1e38abebeadb5d34ff40e5a45b9ebd5e))
* add dmesg color schemes and Chrome Web Store assets ([358235f](https://github.com/hyperb1iss/silkcircuit/commit/358235f8fa9d8682e03eedce9f2ab7dd73e10e6c))
* add Ghostty GTK chrome CSS for all five variants ([f5ed524](https://github.com/hyperb1iss/silkcircuit/commit/f5ed52460e3682c9334a6c339c3428da177bbc1f))
* add neon glow frame overlay at top edge ([c33cb9a](https://github.com/hyperb1iss/silkcircuit/commit/c33cb9a77e76996ced7eff72e8eaf5d278a4c1a4))
* add screenshot gallery and inline previews to README ([978b0c2](https://github.com/hyperb1iss/silkcircuit/commit/978b0c2a1c1b3554b17255137db2fa21e8e92c70))
* add SilkCircuit brand assets and wire into all targets ([730b2fb](https://github.com/hyperb1iss/silkcircuit/commit/730b2fb45f8dddf92a20cf3ce65226c6167141c2))
* **build:** add a scripted screenshot pipeline ([eedda43](https://github.com/hyperb1iss/silkcircuit/commit/eedda439a7aae28c51c95ea407b8934011bb0c33))
* circuit-trace frame pattern, brighter tab text, pink button tint ([fa88753](https://github.com/hyperb1iss/silkcircuit/commit/fa8875365ef2e19a42fa801db69d916fbdb20ef3))
* **ci:** style the release notes with git-iris ([436661a](https://github.com/hyperb1iss/silkcircuit/commit/436661af2713d30d19689b87f7f6559076807bbb))
* denser circuit-trace toolbar pattern ([0dc6729](https://github.com/hyperb1iss/silkcircuit/commit/0dc6729b56d13b7562e06f921c380e46861b90bc))
* **docs:** generate a per-target file table for each extras page ([73f3683](https://github.com/hyperb1iss/silkcircuit/commit/73f3683835d7ccef7bd5e0fc16c2992f11fc4ebe))
* **extra:** add the palette-driven generator engine and registry ([3de7a53](https://github.com/hyperb1iss/silkcircuit/commit/3de7a5341ed6f5520f0255db7862520cb0295644))
* **extra:** export palette json and base16/base24 schemes ([3e4d68e](https://github.com/hyperb1iss/silkcircuit/commit/3e4d68ea87b7345505741dedfa2adcba34b5dd89))
* **extra:** generate Atuin themes from the palette ([531bc67](https://github.com/hyperb1iss/silkcircuit/commit/531bc67e9f4576a97961fddf397715b60a33258c))
* **extra:** generate bat themes ([e4d1e39](https://github.com/hyperb1iss/silkcircuit/commit/e4d1e392e761e1c190f4edd24944179864e2fe7b))
* **extra:** generate btop themes from the palette ([590633a](https://github.com/hyperb1iss/silkcircuit/commit/590633a54ba30183672a347f088b8d22dc35a490))
* **extra:** generate COSMIC ron themes from the palette ([eb9853b](https://github.com/hyperb1iss/silkcircuit/commit/eb9853bacf168332f3c5d9165d7930c20c1f7569))
* **extra:** generate dmesg color schemes from the palette ([5e1a65f](https://github.com/hyperb1iss/silkcircuit/commit/5e1a65fef6f5d4e5256397c7ed07ce19b38a081e))
* **extra:** generate fastfetch configs ([9ecb0aa](https://github.com/hyperb1iss/silkcircuit/commit/9ecb0aae07b36404b9866f0f5514ebfe23e43f1b))
* **extra:** generate foot color themes ([0aa56c4](https://github.com/hyperb1iss/silkcircuit/commit/0aa56c4d6c68a15aa8be8f233c0bdcd146d5ccec))
* **extra:** generate fzf themes for shell and PowerShell ([61819e8](https://github.com/hyperb1iss/silkcircuit/commit/61819e8d86022f88916066804d23019c0ffa6141))
* **extra:** generate ghostty themes and GTK css ([f4dec85](https://github.com/hyperb1iss/silkcircuit/commit/f4dec8582d5bfb336214715c86108f1e31781d20))
* **extra:** generate git colour and delta configs ([b786da1](https://github.com/hyperb1iss/silkcircuit/commit/b786da12372d1b980a91654cff5d349f873053a9))
* **extra:** generate GNU dircolors themes ([f65342e](https://github.com/hyperb1iss/silkcircuit/commit/f65342ea65ac3bb471cd7801e8da629a778c01c9))
* **extra:** generate Helix themes ([982d894](https://github.com/hyperb1iss/silkcircuit/commit/982d894f46bfb4a32460cb081ce4021020c28ce6))
* **extra:** generate iTerm2 colour presets ([21d6a9b](https://github.com/hyperb1iss/silkcircuit/commit/21d6a9b04278681c2db1d543cde6ab2326a966f1))
* **extra:** generate k9s skins from the palette ([e826d73](https://github.com/hyperb1iss/silkcircuit/commit/e826d7344bc168ac9f4b15da9d88086ee83bcf0e))
* **extra:** generate kitty and alacritty for all five variants ([8af5478](https://github.com/hyperb1iss/silkcircuit/commit/8af5478b9e645b6623a9a7854998ec92696cf911))
* **extra:** generate lazygit themes from the palette ([205ac43](https://github.com/hyperb1iss/silkcircuit/commit/205ac435ab63db968c2ab25a532f11830d873591))
* **extra:** generate lsd colour themes ([f0a8793](https://github.com/hyperb1iss/silkcircuit/commit/f0a879344e3305c02aa9c3c93a94623e34d0e410))
* **extra:** generate procs configs ([5dd5c08](https://github.com/hyperb1iss/silkcircuit/commit/5dd5c087390b6c0dc0f204dec5eba01b6bb9e405))
* **extra:** generate slack themes ([0f4f1bc](https://github.com/hyperb1iss/silkcircuit/commit/0f4f1bc42efa6be61421c76c5f2d3d12b54d9753))
* **extra:** generate starship prompts ([05b2994](https://github.com/hyperb1iss/silkcircuit/commit/05b2994df84b27930208ae14f105a60c5f6610d9))
* **extra:** generate the VS Code themes from the palette ([5fae90d](https://github.com/hyperb1iss/silkcircuit/commit/5fae90d29eefdd9f89e665dc13f6890d5a0cb31b))
* **extra:** generate tmux themes from the palette ([1dc300e](https://github.com/hyperb1iss/silkcircuit/commit/1dc300e3e1ae3c389c954fe4ee49e0069f22e698))
* **extra:** generate wezterm color schemes ([56bddbc](https://github.com/hyperb1iss/silkcircuit/commit/56bddbc6b144ae8fe243eaeb8293377edca9dcc1))
* **extra:** generate windows terminal and warp ([831b3ad](https://github.com/hyperb1iss/silkcircuit/commit/831b3adc66d49fd85e908be24fa2853e0d6e3a77))
* **extra:** generate zellij themes ([4d942d7](https://github.com/hyperb1iss/silkcircuit/commit/4d942d7346f4faae448b5d57f1777400952564e2))
* **extra:** harden the engine for the remaining target formats ([91f60a8](https://github.com/hyperb1iss/silkcircuit/commit/91f60a8cfa0ed6d7673cd70f2e3d7d237733a50f))
* full-height purple gradient on toolbar image ([e9c692f](https://github.com/hyperb1iss/silkcircuit/commit/e9c692fd976f7782a2d55eccd2989028777fb572))
* increase NTP background trace vibrancy ([f8e3263](https://github.com/hyperb1iss/silkcircuit/commit/f8e3263b0f6a51bfb988b735bf327cc8bbe7f767))
* **installer:** add native Windows installer ([b200bc9](https://github.com/hyperb1iss/silkcircuit/commit/b200bc90ecd9f6252964ca48333182565123d139))
* **installer:** install dircolors without touching managed configs ([02b5deb](https://github.com/hyperb1iss/silkcircuit/commit/02b5deb1036ae8e92ad7f6224303e60fa438b34b))
* **installer:** rewrite install.ps1 for the generated extras layout ([622a8b5](https://github.com/hyperb1iss/silkcircuit/commit/622a8b544d444e5b30fe6303fbeb2ef2f86ea36c))
* **installer:** rewrite install.sh for the generated extras layout ([bcf9b78](https://github.com/hyperb1iss/silkcircuit/commit/bcf9b78d4755d78e33201f5fdb992188555d2b75))
* **integrations:** cover the rest of snacks and which-key v3 ([bced4c5](https://github.com/hyperb1iss/silkcircuit/commit/bced4c59625033d366324cd6bbb872d49761aaca))
* **integrations:** theme blink.cmp and fzf-lua ([d4725af](https://github.com/hyperb1iss/silkcircuit/commit/d4725af0b20e68326db8d21596223d9c2e97595b))
* **integrations:** theme lazy, dropbar, fidget and context ([436b474](https://github.com/hyperb1iss/silkcircuit/commit/436b474a14359f7668e78b78c4ccfbf1112eeac7))
* **integrations:** theme oil, trouble, grug-far and neotest ([fb218ae](https://github.com/hyperb1iss/silkcircuit/commit/fb218ae9953b793576fea3499bf03403655a166c))
* neon fringe glow at top of toolbar/active tab ([9b9b94b](https://github.com/hyperb1iss/silkcircuit/commit/9b9b94bc3ddffa0df2a8f70fb35a518ba96321ad))
* **palette:** promote the derived accent roles and add a divider ([8ca035e](https://github.com/hyperb1iss/silkcircuit/commit/8ca035ef4f3ea10f46779bd48fb34371e2759e7e))
* **palette:** separate float, cursorline and statusline surfaces ([db1d6af](https://github.com/hyperb1iss/silkcircuit/commit/db1d6af726c09a23349bebf6200daa644e583638))
* **starship:** reflect command status in the prompt ([d3471a6](https://github.com/hyperb1iss/silkcircuit/commit/d3471a64d98c06c993ea208db77194509083d52c))
* store-ready descriptions and screenshots ([b0c240e](https://github.com/hyperb1iss/silkcircuit/commit/b0c240ea752687a3341478e889f5ba903d3f2f1e))
* **theme:** adopt the surface roles ([84147ac](https://github.com/hyperb1iss/silkcircuit/commit/84147ac0ea05c129e48bb15256ef8d148e7409b5))
* **theme:** define the core groups modern Neovim exposes ([e36479b](https://github.com/hyperb1iss/silkcircuit/commit/e36479bb330eb5938256b1ad88f54276482a4ec6))


### Bug Fixes

* **astronvim:** repair bundled plugin specs for current Neovim ([4456ad5](https://github.com/hyperb1iss/silkcircuit/commit/4456ad5c7e8f8f14e1bfac9135ab73a36d804c81))
* **chrome:** stop hardcoding dawn's retired colours in the generator ([a76c0f4](https://github.com/hyperb1iss/silkcircuit/commit/a76c0f4b8c4aaae2b4b1cdc5bc2ed88a7a2ba8e7))
* clean toolbar gradient, no circuit traces ([0ff2e6d](https://github.com/hyperb1iss/silkcircuit/commit/0ff2e6db28d51eec22f728ecd6dd69931eddbacb))
* combine moderate color contrast with accent line ([ffedb57](https://github.com/hyperb1iss/silkcircuit/commit/ffedb5798f09c5abc1ea367d7b6a01f8788ecf64))
* **config:** stop handing out the defaults table ([5c14d6e](https://github.com/hyperb1iss/silkcircuit/commit/5c14d6e94d79ddc130780dc1a61b9789445defae))
* **devex:** close the review findings on the toolchain and hooks ([23e596b](https://github.com/hyperb1iss/silkcircuit/commit/23e596b7677439c57549a00fbacfa06d35619ae3))
* disable MD060 table-column-style lint rule ([88437fb](https://github.com/hyperb1iss/silkcircuit/commit/88437fbb8e7749eb874a3bed04f0338ec3cf8afd))
* **docs:** correct the AstroNvim copy command and the Ghostty CSS claim ([310e282](https://github.com/hyperb1iss/silkcircuit/commit/310e28262e7cf1e7633ce44c4377efe6ba91a808))
* **docs:** point the docs site at the renamed repo ([9d71c64](https://github.com/hyperb1iss/silkcircuit/commit/9d71c64d96bcd34ef41101f0672e433b14b1912c))
* **docs:** scope the block comparison's dash rule to separator cells ([ee1c6b5](https://github.com/hyperb1iss/silkcircuit/commit/ee1c6b52e13ad312f9ae1e34668f124b324390ce))
* **docs:** stop reporting every extras page as changed on every run ([76f5c6a](https://github.com/hyperb1iss/silkcircuit/commit/76f5c6add83153a92ae8355e7cec7eeafda00921))
* **docs:** use stable dircolors reference ([371cdbb](https://github.com/hyperb1iss/silkcircuit/commit/371cdbb96d8c59c37c1ba4c354733ea8e59355ad))
* dramatically improve active/inactive tab contrast ([e76bba9](https://github.com/hyperb1iss/silkcircuit/commit/e76bba9853c8975f2cb081ef9c1f9ca63c639c9f))
* **dropbar:** keep the current-context icon readable on its own background ([599aca8](https://github.com/hyperb1iss/silkcircuit/commit/599aca88f7540ed1d9ee6cd7ad4c858c7841cccd))
* eliminate black separator line between tabs and toolbar ([e2b114e](https://github.com/hyperb1iss/silkcircuit/commit/e2b114e74e1f37088455ffa432c4110b51aa7ebc))
* exclude node_modules from markdownlint in make lint ([cc6bd43](https://github.com/hyperb1iss/silkcircuit/commit/cc6bd436c2e144fc98e9d85e4c69645e8272c126))
* **extra:** correct the fzf floor and drop a deprecated helix modifier ([c07ad70](https://github.com/hyperb1iss/silkcircuit/commit/c07ad704b5c89ae866f6c0a4ca37c963a6e4badc))
* **extra:** correct the tmux version floor and its dim pairs ([3f70e1c](https://github.com/hyperb1iss/silkcircuit/commit/3f70e1c839f56ad755c724d0a9a6c46a886b05a1))
* **extra:** declare the x256 table locally after the lane merge ([f137b2c](https://github.com/hyperb1iss/silkcircuit/commit/f137b2cd35bb3d39bcdce99f86ca5004924b705b))
* **extra:** give every foot theme both colour sections ([ef65e8f](https://github.com/hyperb1iss/silkcircuit/commit/ef65e8f8658b6dfdfd284ed72c9627155e1cc48e))
* **extra:** keep btop gradient stops distinct in every variant ([b8d467a](https://github.com/hyperb1iss/silkcircuit/commit/b8d467a86bc698211c2619c80d139a8d547a9166))
* **extra:** keep COSMIC frosted surfaces on for glow ([744a07d](https://github.com/hyperb1iss/silkcircuit/commit/744a07d4cadefa56143a5117e80da98952de7689))
* **extra:** keep dawn's hovers and sidebar title above 4.5:1 ([bcb8eb8](https://github.com/hyperb1iss/silkcircuit/commit/bcb8eb813b4dd194f698dd47d7cbc5028aa8e97f))
* **extra:** make zellij's emphasis colours readable ([a843e23](https://github.com/hyperb1iss/silkcircuit/commit/a843e238d1042ec87f8b347f001d8c9fa109d83b))
* **extra:** pass decoded channels to the x256 quantizer ([0abb24a](https://github.com/hyperb1iss/silkcircuit/commit/0abb24a8acbdd3f0ffee5fe84392f099a862aaaa))
* **extra:** point the slack registry at an article that exists ([5955611](https://github.com/hyperb1iss/silkcircuit/commit/5955611620c17768fec36398a7dc545d113020ed))
* **extra:** restore the fastfetch icons and give bat a gutter ([a342a1a](https://github.com/hyperb1iss/silkcircuit/commit/a342a1a3412d06c8df4abe7944645c40aed019be))
* **extra:** restore WCAG AA on the k9s table header ([2af28f7](https://github.com/hyperb1iss/silkcircuit/commit/2af28f746611bbf3cb4a77c9560fdf0c092ff713))
* **extra:** retune the roles that wash out on dawn ([5e64c9c](https://github.com/hyperb1iss/silkcircuit/commit/5e64c9cb4646641cb5106bdb7d3e9d40dab0718a))
* **extras:** repair two statusline bugs in the astronvim lualine extra ([b6b3f57](https://github.com/hyperb1iss/silkcircuit/commit/b6b3f5787ca84bd6e59cda1d7474483f7e94e0f8))
* **glow:** repaint on variant switch, stop cmp clobbering PmenuSel ([b0701b5](https://github.com/hyperb1iss/silkcircuit/commit/b0701b5d2157b2c9533374fe54140194c02e050e))
* **health:** report contrast honestly and require Neovim 0.10 ([ac8d144](https://github.com/hyperb1iss/silkcircuit/commit/ac8d144e3bb4af846c2bd509e306b25a070782ee))
* **highlight:** pass attributes through and honour style overrides ([f20a846](https://github.com/hyperb1iss/silkcircuit/commit/f20a84687b609cdde3b3a1b9cc7a7fcc7b81f369))
* **installer:** anchor the k9s lookups on direct children ([09338b6](https://github.com/hyperb1iss/silkcircuit/commit/09338b6c295ae6fc4eb80e87d56931df41f77249))
* **installer:** guard the sequence case and the backup path on both sides ([fb8e7cc](https://github.com/hyperb1iss/silkcircuit/commit/fb8e7cc1a2030b92dd6eeaf8afaf0589e698ade1))
* **installer:** handle BOM, flow-valued ui, and an empty k9s config ([897a68b](https://github.com/hyperb1iss/silkcircuit/commit/897a68b3d269183f491ff39ea3d7d0a220acb85d))
* **installer:** merge the k9s skin instead of appending a second mapping ([05c776b](https://github.com/hyperb1iss/silkcircuit/commit/05c776baa5df7f277be74cf264d8a70bcb4cd4ad))
* **installer:** never write into a git repo the installer does not own ([0937c93](https://github.com/hyperb1iss/silkcircuit/commit/0937c9391fe868e4c380c70ddbcbdc93d64033cc))
* **installer:** never write the k9s config through a symlink ([e880d7f](https://github.com/hyperb1iss/silkcircuit/commit/e880d7fe4b3bacf71d5f8c3b1191c133953646e1))
* **installer:** print the Slack line, and stop naming neon by default ([5a866fc](https://github.com/hyperb1iss/silkcircuit/commit/5a866fc50aed4e775b82a095bc2accbafe68ed84))
* **installer:** report why a k9s write failed instead of guessing ([349ac8c](https://github.com/hyperb1iss/silkcircuit/commit/349ac8c58059d195d4709d14e812dbdc781d6391))
* **installer:** scope the k9s skin search and refuse flow-style configs ([d07ee57](https://github.com/hyperb1iss/silkcircuit/commit/d07ee57e4ca7266a14ecba8f4c1367b3dccacaae))
* **installer:** stop writing config through symlinked destinations ([4dbe234](https://github.com/hyperb1iss/silkcircuit/commit/4dbe2341ab163e38bbf5af0f0d2f828ecb93091b))
* **installer:** survive a k9s config that cannot be read or written ([8819f45](https://github.com/hyperb1iss/silkcircuit/commit/8819f4520f8a7e707a9a69fe18bac1229595fb18))
* **integrations:** correct the which-key keycap and dropbar name groups ([4b1297c](https://github.com/hyperb1iss/silkcircuit/commit/4b1297c0c4103816dc143fca73431c47bf073462))
* **integrations:** keep the caret and grey bubble readable everywhere ([d884dd0](https://github.com/hyperb1iss/silkcircuit/commit/d884dd0a0a99c3970c59f028bc791ff7831dbd3b))
* **integrations:** stop requiring foreign plugins to detect them ([d13b4d6](https://github.com/hyperb1iss/silkcircuit/commit/d13b4d6b616f08b8413bba7752201712704d4c06))
* lighten toolbar/frame/tab 6% to soften Chrome's tab stroke ([86c1af9](https://github.com/hyperb1iss/silkcircuit/commit/86c1af94376fdb184338ad9d2f3ad9ca8fc8309f))
* **lsp:** link unresolved references to a group that exists ([50f227b](https://github.com/hyperb1iss/silkcircuit/commit/50f227b65c71908288bd386373a0179990643e3f))
* **lualine:** drive the statusline from one palette-aware theme ([c27c670](https://github.com/hyperb1iss/silkcircuit/commit/c27c6703ffb12eddc61ef9d76289d44cbac6104f))
* match all tab/frame/toolbar colors to eliminate separator ([a2983e8](https://github.com/hyperb1iss/silkcircuit/commit/a2983e8c8f34e470dd390e44c95b1df5f4e6c17f))
* **palette:** define missing color keys and blend alpha to solid ([75b55f7](https://github.com/hyperb1iss/silkcircuit/commit/75b55f7786c0c51e5ed8c02b5a0092b6f8a91722))
* **palette:** give glow distinct purple and bright cyan ([74605bd](https://github.com/hyperb1iss/silkcircuit/commit/74605bd8310cc56821bf2d08098582c1ac8d511a))
* **palette:** make dawn readable ([ccd6736](https://github.com/hyperb1iss/silkcircuit/commit/ccd6736ceb22032ffe7de67c3788fad12b49add6))
* **palette:** make line numbers clear AA on every variant ([694577f](https://github.com/hyperb1iss/silkcircuit/commit/694577f774deef069ec4a758b6ec253e04dc0406))
* **palette:** retune vibrant coral ([105f0ee](https://github.com/hyperb1iss/silkcircuit/commit/105f0eee3a95266ab77bb228ce7aa4a90c5fbda2))
* **palette:** split neon's bright green from its normal green ([6aaf2c5](https://github.com/hyperb1iss/silkcircuit/commit/6aaf2c5e150e72488e184edf3eafbd9cf15d717f))
* **palette:** true reds in the terminal contract ([3c37dbf](https://github.com/hyperb1iss/silkcircuit/commit/3c37dbf758060953c2b85eb131bab4e8bc9eb248))
* plain text store descriptions, no markdown or fire emojis ([0564ff3](https://github.com/hyperb1iss/silkcircuit/commit/0564ff35b45d5c981e264ac854b8dc54f753928e))
* **preferences:** apply before the theme, let explicit config win ([b627381](https://github.com/hyperb1iss/silkcircuit/commit/b62738176cf98c091fc9df2db56aa1fe0b78abd7))
* put circuit pattern on toolbar (not frame) per Chrome convention ([5d1483a](https://github.com/hyperb1iss/silkcircuit/commit/5d1483a8219769be463d5e507d3b8f7f99439307))
* remove frame/tab images, use only toolbar gradient + colors ([20a2135](https://github.com/hyperb1iss/silkcircuit/commit/20a21358f51ceb96f54ad5457aff675ad1551297))
* resolve all markdownlint errors ([b1dbc1a](https://github.com/hyperb1iss/silkcircuit/commit/b1dbc1aabed9f06ab95c7ca8640acf1e639f327e))
* resolve k9s config path on macOS and auto-activate skin ([ce25c1d](https://github.com/hyperb1iss/silkcircuit/commit/ce25c1d03cc55d65da8f083aad3ac3a0563f432d))
* restore full purple gradient toolbar and clarify frame image role ([1ecde6b](https://github.com/hyperb1iss/silkcircuit/commit/1ecde6b43aaf2da679b874a1d9a43eb5fa60159d))
* restore magenta/coral toolbar button icons ([2aa46d7](https://github.com/hyperb1iss/silkcircuit/commit/2aa46d7252ddcf53c89724bed8d437fbb7fb0caa))
* revert toolbar lightening, use text contrast instead ([ea1955e](https://github.com/hyperb1iss/silkcircuit/commit/ea1955e70cda789e993f65dd3155d4116adab541))
* **starship:** restore the handcrafted prompt design ([b549c11](https://github.com/hyperb1iss/silkcircuit/commit/b549c11ab1a108f843dd3bfb8b8c11a15798aa4d))
* **theme:** keep functions and keyword subtypes plain by default ([e3b910a](https://github.com/hyperb1iss/silkcircuit/commit/e3b910a8629583ebcf58f486a34769e2fe99068a))
* trim manifest descriptions to 132 char limit ([f624ce5](https://github.com/hyperb1iss/silkcircuit/commit/f624ce551a0783c5161a4ad314b86b9f9e7a0ced))
* use butterfly and night city emojis in store descriptions ([4e968b8](https://github.com/hyperb1iss/silkcircuit/commit/4e968b80b0dd92f3cbf7d8d62bd990df5111777d))
* use fixed seeds for deterministic NTP background generation ([3ecd5a4](https://github.com/hyperb1iss/silkcircuit/commit/3ecd5a4de748459027821acc7d7865af4207053c))
* use RGBA tab background to soften tab stroke ([49fbbb9](https://github.com/hyperb1iss/silkcircuit/commit/49fbbb9ee26683bc852374149d4443bf554cafbb))


### Performance

* **starship:** skip submodule scanning in git_status ([7d1385d](https://github.com/hyperb1iss/silkcircuit/commit/7d1385d5f1da08ae751d575ddef4227edd6f8041))


### Refactors

* **chrome:** read the palette export instead of a mirrored dict ([6588228](https://github.com/hyperb1iss/silkcircuit/commit/658822817db70925a17497b938c86181741ad7c6))
* remove dead code blocks and duplicate color math ([ede7346](https://github.com/hyperb1iss/silkcircuit/commit/ede7346029e474fb46a21126b915589fbdb00364))
* remove the compiled cache ([487a724](https://github.com/hyperb1iss/silkcircuit/commit/487a72402d2b5f32a530a38c3137d8e664788134))
* rename silkcircuit-nvim to silkcircuit and rebrand as unified design system ([49f5b79](https://github.com/hyperb1iss/silkcircuit/commit/49f5b79a68f1b1b2d46f6966d171bfdf7a3ab389))
* replace markdownlint with prettier for markdown formatting ([840b1fc](https://github.com/hyperb1iss/silkcircuit/commit/840b1fce7451a0a244fbd06900b1e5499b37a9a7))
* **starship:** drop the docker context segment ([38d7966](https://github.com/hyperb1iss/silkcircuit/commit/38d79660716a3eb6f9d8c286438a2921ca715746))
* **vscode:** render from the palette roles ([a8464af](https://github.com/hyperb1iss/silkcircuit/commit/a8464aff6cae198ca0a258947e1899c3183d1eff))


### Documentation

* add CONTRIBUTING ([dd73d67](https://github.com/hyperb1iss/silkcircuit/commit/dd73d6760e8c0e936c0c67b319d3e13125d9bfc2))
* **agents:** teach the v2 loading model ([35c8d3b](https://github.com/hyperb1iss/silkcircuit/commit/35c8d3bd2ad6ef95d9a78ad9061d1f3d49c5ebdf))
* correct counts, paths, and coverage against the actual tree ([e5b711f](https://github.com/hyperb1iss/silkcircuit/commit/e5b711f5b3abd68cfd97bb1c9b3c41d4e86978ec))
* correct the counts and the palette table ([8d7e0c0](https://github.com/hyperb1iss/silkcircuit/commit/8d7e0c0899c5103770c16d3464bb634a1e836ca6))
* describe the whole design system in the site metadata ([4093c45](https://github.com/hyperb1iss/silkcircuit/commit/4093c458138ff1af296cf47fb996c5db37c611f6))
* **dircolors:** add installation and shell activation guide ([d637861](https://github.com/hyperb1iss/silkcircuit/commit/d6378614d25e0e86f71c525cb543f77fe1133525))
* drop the compile cache story and raise the floor to Neovim 0.10 ([54b58e5](https://github.com/hyperb1iss/silkcircuit/commit/54b58e57a2ed1eaca9bb930ed76b64507cfe10e0))
* expand gallery sections, tune README pacing ([613ea4d](https://github.com/hyperb1iss/silkcircuit/commit/613ea4d84476c148c5ecd4c08f74aec4d5555857))
* explain the generation pipeline on its own page ([c40276f](https://github.com/hyperb1iss/silkcircuit/commit/c40276fb9b9f9d3d61fbf9d075189e13c8efa56e))
* **extras:** correct the claims a reader would act on and fail ([aac5c80](https://github.com/hyperb1iss/silkcircuit/commit/aac5c80cd5debb59e309f568dcc1d7eccb8763ed))
* **extras:** describe the generated slack themes ([f3be833](https://github.com/hyperb1iss/silkcircuit/commit/f3be833a1717c19aedb5902437abdebcebbb181e))
* **extras:** fix the installer equivalence and the Ghostty CSS path ([a6a3e0a](https://github.com/hyperb1iss/silkcircuit/commit/a6a3e0a653f22ba1054d9708b1563a93f6b5675d))
* **extras:** give every generated target its own page ([93c3f84](https://github.com/hyperb1iss/silkcircuit/commit/93c3f845cbd391173a43890d112058529b1d89e5))
* **extras:** pull back four claims I cannot substantiate ([d2a2bb4](https://github.com/hyperb1iss/silkcircuit/commit/d2a2bb413bad5313326cb78078680e0abb8fdd61))
* give vibrant its own column and fix role labels ([cd44118](https://github.com/hyperb1iss/silkcircuit/commit/cd44118d4fc7d36aa24b7fa8abc12fad9efb8ae9))
* **k9s:** drop the empty screenshots heading ([1046a48](https://github.com/hyperb1iss/silkcircuit/commit/1046a48efea0702f66ad5472b00d31e382c64e85))
* **kitty:** correct the last installer equivalence claim ([9898944](https://github.com/hyperb1iss/silkcircuit/commit/9898944976f9d424523c222a2512cd05f8bda4bb))
* list the ten new integrations and drop the detection claim ([43feae5](https://github.com/hyperb1iss/silkcircuit/commit/43feae59f7cb70a7ae6a9cc08f75ee5a86cf3505))
* point the extras quick-setup at the generated terminal paths ([07715d8](https://github.com/hyperb1iss/silkcircuit/commit/07715d8e0a5eb93ae6e67337d3a6ab6c22124064))
* point the extras setup at the generated tool paths ([f1aa6a6](https://github.com/hyperb1iss/silkcircuit/commit/f1aa6a66401d83ab1345d32020098ca66390e1fc))
* purge em dashes, delete slop, and apply brand tagline across all docs ([8e34490](https://github.com/hyperb1iss/silkcircuit/commit/8e344905bca4a7025ebdf10da3665caced049b1f))
* regenerate the extras tables after merging the apps lane ([771c0f4](https://github.com/hyperb1iss/silkcircuit/commit/771c0f42761e463f570942f3bce342c76ca00ed5))
* regenerate the extras tables after merging the tool lanes ([6383f25](https://github.com/hyperb1iss/silkcircuit/commit/6383f2532e4ec7d275bf76b20a5f5d06891217ad))
* regenerate the extras tables after merging the tools lane ([05c9bea](https://github.com/hyperb1iss/silkcircuit/commit/05c9bead07552a00b7b28909478f897f79abc644))
* repair scrub artifacts in the READMEs and store copy ([6100f7f](https://github.com/hyperb1iss/silkcircuit/commit/6100f7ff2acacd61529809da51d18095c323c8b3))
* repair the prose a past em-dash scrub broke ([16147ff](https://github.com/hyperb1iss/silkcircuit/commit/16147ff6354be6d571cde1fbaf8473238e184866))
* replace the emoji house style bans ([745cc78](https://github.com/hyperb1iss/silkcircuit/commit/745cc7851616edd825cfb4fa7501a8938bf4f677))
* retire the cache story and the auto-detect framing ([341f933](https://github.com/hyperb1iss/silkcircuit/commit/341f933482bb46a4cb6d1e5374c19c73188183ce))
* retire the pre-generator paths from the READMEs ([834eefc](https://github.com/hyperb1iss/silkcircuit/commit/834eefc649f2e339aac0061c1bfd399ec7913862))
* rewrite the terminals guide for the generated layout ([ee33388](https://github.com/hyperb1iss/silkcircuit/commit/ee3338878d90776e592c942e60bb69baa5413deb))
* settle on one spelling and stop claiming a parity that is absent ([1d3fd4c](https://github.com/hyperb1iss/silkcircuit/commit/1d3fd4cafd616bba150a3d30e5983ddcd24b3a4f))
* **starship:** explain why a configured module is still absent ([c468334](https://github.com/hyperb1iss/silkcircuit/commit/c468334fd7080515d94ddad388cc50c4ca5df2b9))
* state the semantic-first rule ([800ba23](https://github.com/hyperb1iss/silkcircuit/commit/800ba23fff79d1e462bd08412be7ee06e4ed3175))
* unify brand voice and add Hyperbliss footer ([a2a8a76](https://github.com/hyperb1iss/silkcircuit/commit/a2a8a769aa42b1faa2fa9f82ccba59b46177d83c))
* update the value tables for the retuned palette ([4a17c3c](https://github.com/hyperb1iss/silkcircuit/commit/4a17c3c36085cad78e560c90c193f34ceba5b248))
* **vimdoc:** rewrite the help to match what ships ([3f39559](https://github.com/hyperb1iss/silkcircuit/commit/3f395597278c18502aff04beca59a7867839a024))
* **vscode:** document Dawn and stop shipping screenshots in the vsix ([38e517d](https://github.com/hyperb1iss/silkcircuit/commit/38e517d1717abb78c52518f2c4f38b5fab81d734))


### Build and Toolchain

* pin the toolchain with mise and rework the make targets ([b811424](https://github.com/hyperb1iss/silkcircuit/commit/b8114246f77aec6688fc2f227dbb08e5fccae861))
* stop passing the deleted root init.lua to stylua ([7c8e3ed](https://github.com/hyperb1iss/silkcircuit/commit/7c8e3edee924a0edb1df6bd952ac6ea1b1a787bb))
* unpin Neovim, and stop the docs overclaiming the generators ([b4e88da](https://github.com/hyperb1iss/silkcircuit/commit/b4e88da3d251e1d1ece7214d82b49128f2235207))


### Chores

* **vscode:** retire the pre-retune contrast numbers in the comment ([5cd6f3b](https://github.com/hyperb1iss/silkcircuit/commit/5cd6f3b41706f6b60dd0b22463e09da4d6f4d86e))
