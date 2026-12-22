---
title: 300 Main Interactive Kiosk
summary: "A touchless HTML5 kiosk set up in the lobby when Artis announced 300 Main, showing renders and history, controlled with a LEAP Motion sensor."
type: archived
order: 12
kind: Interactive kiosk
years: "2016"
image: /assets/projects/300mainkiosk.webp
tech: ["HTML5", "jQuery", "LEAP Motion"]
notes: Retired in April 2024, after eight years in the lobby.
---

### The brief

My employer at the time was announcing big redevelopment plans of our office complex in downtown Winnipeg and as part of the promotional events and activities, we came up with an idea to build an interactive multimedia experience for the guests of the press event and visitors. This will showcase initial conceptions in the 70s to the planned renderings of the future new buildings and renovations. We thought of ideas other than just a simple touchscreen - and we came up with the kiosk idea.

We received the renderings and plans months ahead of the April 2016 announcement, and because these are very sensitive material at the time, only our department and the executives are initially involved in this kiosk project, we had to sign an NDA and we had to lock down our department's office while we worked on it.

### The hardware

For this kiosk we picked 3 16:9 borderless displays, sitting next to each other in portrait orientation, giving us a 3240 x 1920 pixel screen. The primary input utilized a LEAP motion controller. The main interaction took place in a web-based application running jQuery and its LEAP motion library running inside a Google Chrome instance in a kiosk mode. We picked an overhead directional (ultrasonic speaker) so that only the person standing in front of the input podium can hear the audio.

### UI/UX

We designed the whole UI to embrace the 3-screen configuration. The main design language revolved around the 3 parts of the main screen. Interaction was another challenge - while the LEAP motion controller can try and detect a tap-in-the-air gesture, we found it inconsistent and finicky throughout the testing. As a backup plan, we adopted the idea of the Kinect-style input where a user hovers over a button/action element for a few seconds to trigger it as a substitute to the "click" event.

### Arcade-game like design

When I was building the main presentation aspect, I took into consideration that this installation will be running 24/7 - it's where the idea of the arcade game design came into mind. Arcade machines play a demo/attract loop by default, indefinitely, to attract people to play; in our case, to invite engagement.

So I requested for a looping video teaser of the contents, which will play on the main home screen, together with a small popup with basic directions for spectators. Once a hand wave is detected, the attract sequence stops, and the menu enters the screen and lets the user interact with it. Once people are done, they can simply walk away. After 10 minutes of inactivity, the menu simply closes and it restarts the demo sequence.

### Accessibility

We ensured to use big, legible fonts on all the screens to ensure that people around can still observe and read what's on the screen. Since we used a directional speaker, only the person in front can hear the audio. To ensure spectator accessibility, we added subtitles to all of the videos that were playing.

In 2016 when AI transcription wasn't a reality just yet, I simply asked the multimedia team for the transcripts they use for the presentations and I used Aegisub to time the lines, export to SRT and convert to VTT for web use.

### Basic maintenance

We added a script to tell Chrome to automatically reload the page every midnight. The main PC is hidden behind the monitors, and every time there's an update, I would time it during the quiet parts of the day to update the PC via a USB stick.

### Preparing for the launch

We had a set of temporary hoarding around the kiosk when we were initially setting up for the big press announcement. We had a few executives test it out behind the scenes, and we had a homepage hero update and a dedicated landing page all good to go.

During the morning of the big announcement, the site buckled under sudden surge of traffic, that it wasn't until a few hours after the press event that I was able to update our website with all the new information.

It was a fun experience showing the kiosk to visitors, affiliates and members of the press. This was their first glance into the planned renovations for 360 Main and the new 300 Main building. Some people were able to pick it up right away, and a few had to practice a bit.