---
title: 300 Main Interactive Kiosk
summary: "A touchless HTML5 kiosk set up in the lobby when Artis announced 300 Main, showing renders and history, controlled with a LEAP Motion sensor."
type: archived
order: 12
kind: Interactive kiosk
years: "2016"
role: UI design & frontend development
image: /assets/projects/300mainkiosk.webp
tech: ["HTML5", "jQuery", "LEAP Motion"]
notes: Retired in April 2024, after eight years in the lobby.
highlights:
  - { label: Three portrait screens, value: "3240 x 1920" }
  - { label: 'In the lobby', value: "8 years" }
---

### The brief

April 7th, 2016 - My employer Artis REIT at the time was announcing big redevelopment plans of our office complex in downtown Winnipeg. As part of the promotional events and activities, we came up with an idea to build an interactive multimedia experience for the guests of the press event and visitors. It would showcase initial conceptions in the 70s to the planned renderings of the future new buildings and renovations. We thought of ideas other than just a simple touchscreen - and we came up with the kiosk idea.

We received the renderings and plans months ahead of the April 2016 announcement. Because the renderings were confidential, only our department and the executives were involved. We signed NDAs and locked down our office for weeks.

### The hardware

For this kiosk we picked three 16:9 borderless displays, sitting next to each other in portrait orientation, giving us a 3240 x 1920 pixel screen. The primary input utilized a LEAP motion controller. The main interaction took place in a web-based application running jQuery and its LEAP motion library running inside a Google Chrome instance in a kiosk mode. We picked an overhead directional (ultrasonic) speaker so that only the person standing in front of the input podium could hear the audio. All of this is controlled by a Windows 8.1 PC mounted and hidden behind the screens.

### UI/UX

We designed the whole UI to embrace the 3-screen configuration. The main design language revolved around the 3 "slices" of the main screen. The main menu always utilized the center slice, and descriptions were always positioned to the rightmost slice, so the bezels never cut through content.

<figure class="shot">
  <img src="/assets/projects/kiosk-menu.webp" width="1200" height="711" loading="lazy" alt="A UI concept dividing the screen into three equal slices, with the contents and a giant call-to-action button occupying the center slice, with left and right arrow buttons on the outer edges.">
  <figcaption><b>Center slice catches attention. </b> The middle slice greets the user with the first menu item after activating the motion sensor. UI concepts shown on this page were originally sketched on paper in 2016 and redrawn.</figcaption>
</figure>

The first challenge is figuring out how to let users interact with the giant screens with a motion sensor when there's no "click" event. While the LEAP motion controller can try and detect a tap-in-the-air gesture, we found it inconsistent and finicky throughout the testing. As a backup plan, we adopted the idea of the Kinect-style approach. It's where a user hovers over a button/action element for two seconds, while a gauge fills to show it's working. Move away and it cancels.

<figure class="shot">
  <img src="/assets/projects/kiosk-hover.webp" width="1200" height="407" loading="lazy" alt="Three states of a back button: hover with the hand cursor on it, a blue gauge filling about halfway, and fully filled when selected.">
  <figcaption><b>Kinect-style navigation. </b> Maintain hover on an interactive element to confirm.</figcaption>
</figure>

I added a small Easter egg in the main demo screen - there's a small box indicating the version/build number and I added a -AL suffix at the end.

### Built like an arcade cabinet

When I was building the main presentation aspect, I took into consideration that this installation would be running 24/7 - it's where the idea of the arcade game design came into mind. Arcade machines play a demo/attract loop by default, indefinitely, to attract people to play; in our case, to invite engagement.

So I asked for a looping video teaser of the contents, which will play on the main home screen, together with a small popup with basic directions for spectators. Once a hand wave is detected, the attract sequence stops, and the menu enters the screen and lets the user interact with it. Once people are done, they can simply walk away. After 10 minutes of inactivity, the menu simply closes and it restarts the demo sequence.

<figure class="shot">
  <img src="/assets/projects/kiosk-attract.webp" width="1200" height="711" loading="lazy" alt="UI concept of the kiosk in the demo sequence, showing a box welcoming guests and giving them the direction to use their hands to navigate around the screen">
  <figcaption><b>Invite and instruct. </b> The experience begins as soon as the LEAP motion sensor detects hand movement.</figcaption>
</figure>

For this history part, the building managers provided us with a compilation of news clippings related to the building, dating back from its previous owners in the 70s with its initial plans, early miniatures, and mockups. We scanned 146 pages worth of historical content and then did some minor restorative work. We were digitizing a part of Winnipeg's history!

<figure class="shot">
  <img src="/assets/projects/kiosk-history.webp" width="1200" height="760" loading="lazy" alt="A photo of the real History screen, with two scanned book pages and a description panel, overlapped by its UI concept.">
  <figcaption><b>From concept to reality. </b> The 3-slice design language translated nicely into the real thing, and the bezels all but disappeared.</figcaption>
</figure>

### Accessibility

Text was set large enough to read from a few steps back, so the crowd behind the user could follow along. Since we used a directional speaker, only the person in front could hear the audio. To ensure spectator accessibility, we added subtitles to all of the videos that were playing.

In 2016 when AI transcription wasn't an option yet, I simply asked the multimedia team for the transcripts they used for the presentations and I installed Aegisub to time the lines, export to SRT and convert to VTT for web use.

<figure class="shot">
  <img src="/assets/projects/kiosk-video.webp" width="1200" height="711" loading="lazy" alt="A UI concept of the video player: the video spans the two left screens with a subtitle line and progress bar, back and full screen buttons below, and the title and description on the right.">
  <figcaption><b>Everyone can follow along. </b> All the playable videos in the kiosk featured subtitles.</figcaption>
</figure>

### Basic maintenance

We added a script to tell Chrome to automatically reload the page every midnight, and in the event of a power outage and the PC is forced to reboot, we wrote a startup script to boot Chrome in kiosk mode right away. For content updates, I would time it during the quiet parts of the day to update the PC via a USB stick. Its straightforward approach allowed it to run continuously for 8 years.

### Preparing for the launch

We had a set of temporary hoarding around the kiosk when we were initially setting up for the big press announcement. We had a few executives test it out behind the scenes, and we had a homepage hero update and a dedicated landing page all good to go.

Getting ready for the press event was another experience of its own - cameras and media everywhere for this big project that's set to help revitalize Downtown Winnipeg. I got to wear a suit and a flashy name tag saying "I'm a big part of this event!"

<figure class="shot">
  <img src="/assets/projects/kiosk-me-badge.webp" width="1200" height="760" loading="lazy" alt="A photo of me standing in front of the kiosk installation, and an inset photo of my event name tag.">
  <figcaption><b>It's me!</b> Posing in front of the project I helped bring to life.</figcaption>
</figure>

During the morning of the big announcement, the site buckled under the sudden surge of traffic, so it wasn't until a few hours after the press event ended that I was able to update our website with all the new information.

It was a fun experience showing the kiosk to visitors, affiliates and members of the press. This was their first glance into the planned renovations for 360 Main and the new 300 Main building. Some people were able to pick it up right away, and a few had to practice a bit.

<figure class="shot">
  <img src="/assets/projects/kiosk-visitors.webp" width="1200" height="810" loading="lazy" alt="Three guests in suits watching a video rendering on the kiosk, one gesturing at the screen.">
  <figcaption><b>UI/UX in action. </b> People are lining up to experience the kiosk!</figcaption>
</figure>

### Aftermath

We installed a small piece of JavaScript monitoring engagement. It begins recording when it exits out of demo mode and it tracks which sections got the most interactions and pauses when a session ends (goes back to demo) - a la Google Analytics. We used that data to figure out which sections to prioritize when updating content.

It stayed running for 8 years - even beyond my tenure in the company and the actual 300 Main's opening day, until April 2024 when it was dismantled for good, leaving an empty spot in the lobby that it occupied for close to a decade.

### 2026 Reflections

That was one of the most fun projects I've worked on not just because it's an interactive Web app, but one of the projects I worked on that I actually get to see people use and I got to evaluate how my system worked and how it was perceived.

Working in web, I've been accustomed to making things work in a near-infinite amount of non-standard screen sizes. So with this project using a fixed resolution initially presenting a "limit," turns out I have a better control of things on a fixed medium. No worries about misaligning elements or rendering issues - I can easily assign something an X/Y value and they work as intended... just like print media!

If I get to work on a similar project again today, what I'd do differently is probably use a newer framework - or just vanilla JS. At the time we just needed jQuery because that's one of the libraries LEAP Motion has provided for, and it was the path of least resistance. I would also probably pick a simple trackpad - while the LEAP Motion was fun experience, at some point I've observed people walk away because they got too tired of waving their hands around. Maintenance is a thing of its own - I had to regularly clean the optical sensor. Or I could repurpose a depth camera like the Kinect --- that probably will have a higher-resolution sensor and could detect gestures more accurately. I would also probably let it download updates online via an endpoint.

It's been 10 years since this project, but I would do it again in a heartbeat.