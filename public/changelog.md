# Changelogs

All notable changes to this site are documented here.

## platform-3/3v

### Season 2 (Ashley / Cinderella)

#### S2.0 (01/01/2027)
- Introducing all new UI/UX with WindowsManager & application system + more animations!
- Merged to Vite from Next
- Switched-up to Preact (11) & Hono
- Brand new themes: Space (base, refreshed from Moon), Cyber & Bloom. 
- Brand new Setup wizard for newcomers!
- Security updates & performance improvements
- Codebase streamlining & more loading optimizations

### Season 1 (Hiyuki)

#### S1.2 (12/06/2026)
- Fixed light bulbs decorations covered by status bar (mobile view)
- Fixed abnormally text on changelog platform switcher (mobile view)
- Added Fireworks

#### S1.1 (12/01/2026)
- Switched to downscaled GIFs
- Fixed duplicate loading icons (seasonal themes)
- Emergency theme visual fixes
- Added Xmas elements
- [update-1] Logo file naming fixes & content warp fixes (for boxes & dialogs contents)

#### S1.0 (11/30/2026)
- Introducing Dual Blocks - now the default layout, with animated left/right positions
- Introducing Customization panel with Looks & Themes choices
- Introducing Luminated - light patterns & effects that follow your cursor
- Entrance animations with Shuffle mode & more fade endings
- Perf status with measurement, GPU list & browser detections
- Clock format options, new status bar & mobile layout
- Introducing intro and more loading animations, with optimized loading sequences
- Hero & heading animations
- Switched to Fluent UI icons
- Site version moved to the Controls footer
- Theme color support for Chromium browsers (mobile)
- Updated to React 19 with secured Workers access & protected tracks CDN

## platform-2

First introduced in version 3.0, used till version 6.x.

### 甘雨 (latin: Ganyu, codename: chuntian)

#### [6.2 - 10/10/2026]
- Introducing Search in Gallery & Music - help you find photos quicker
- Implement play single track mode & playing track auto-save in MusicPlayer
- Fixed a visual bug which caused vertical volume slider unable to set at exact 50% & dynamically rescale it
- Gallery: specific Album sets in each genre, Sort by filter & timeline scrollbar
- Rescale VideoPlayer for large DPI display

#### [6.1 - 10/08/2026]
- Introducing Ambient mode for Music Player!
- Visual & bugs fixes
- Gallery now has List filter with more mobile UI optimizations 
- Loadline rebuild for Gallery or any kind of photos/videos so it should load much faster
- New Collection section for Devices & Equipments
- New important alert for Linux users about VA-API driver (for HEVC decoding)
- [update-1] Knob style synchronized for range sliders & new single track mode
- [update-1] Move site-assets database directly on D1 SQlite for quicker access (and easier for me to manage!)
- [update-2] Animation optimization

#### [6.0 - 10/06/2026]
- Goodbye Snow, it's the Year of G(oat)anyu!
- Introducing HuBar - a new combination of Topbar & navpill, with options on styles & positions!
- Updated At a glance - now with themes customization & changelog viewer!
- Introducing Theme customization: with Theme sets, Accent colors (by set), Logo changer & auto theme (based on browser reference)
- Language switcher - switch between English or Vietnamese
- Introducing Music Player - play selected music available directly on server.
- Gallery revamped to v3 - new collage UI, album bar, 2 sections: Still (photos) & Motion (videos)
- StatusClock now use hover to show status in replacing retractable status reveal
- Switched site-assets from GitHub to Gitea
- Page transition for more fancy!
- Scaling & alignment optimizations
- Brighter background video 
- Change from loading spin to loading bar (Android style)
- Implementing video player & photo viewer system
- Added indicator swipe for multiple panels & improved swipe gestures
- Repaired hovertips & switch page indicator from circle backdrop to highlighted dash

### Царица (a.k.a Анастасия Фёдоровна Снежная, codename: frost)

#### [5.0 - 08/20/2026]
- Introducing Snow theme! Hall to Tsaritsa!
- Revamped Home UI with background video
- At a glance panel now hidden with the navpill
- Unified Status & Clock into one 
- Introducing Glass Effect
- Better theme transition sync
- Gallery improvements (photos/set count)
- Switched from GitHub to Cloudflare R2 bucket storage for photos CDN
- Implement Glass Mode
- Rebrand to more masarou!
- Animation optimization & banner scaling fixes

### Columbina (codename: moon)

#### [4.2 - 08/07/2026]
- Gallery rebuild & refreshed UI
- Added OLED mode for dark theme
- Bring back topbar blur (removed in testing animation previously)
- [update-1] Packing sub-albums onto a scrollbar

#### [4.1 - 07/21/2026]
- Switch completely to TypeScript
- The end of glassy boxes, reduced up to 30% GPU usage
- Removed fluid animation & replaced with shooting stars (and moon, with massive GPU usage reduction) 
- Massive Gallery update & introducing Google Photos link in albums (finally! but only 2 albums for now...)
- I'm no longer a cosplayer...
- [update-1] Re-optimized mesh background & row of chips (in Gallery)

#### [4.0 - 07/13/2026]
- Friendship ended with Furina, now Columbina Hyposelenia is my friend!
- Navigation pill now can be interchangable between left and bottom auto-hide (and disabled when Lite mode activated, available for desktop scale only)
- Changelog now can be viewed directly on page
- Backdrop changed from waves to fluid particles
- Better pills on At a glance

### Furina (codename: soap)

#### [3.1 - 07/07/2026]
- Included changelog.md

#### [3.0 - 07/05/2026]
- Initial release
- Implement Lite mode for weak hardware