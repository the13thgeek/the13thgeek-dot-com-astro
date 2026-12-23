---
title: Hello again.
excerpt: "My website grew alongside me all this time. So why stop now?"
readingTime: 6
pubDate: 2026-12-22T12:00:00.000Z
author: the13thgeek
categories: ["Journal"]
tags: ["web-dev", "astro", "react", "php"]
tags: 
featuredImage: "/assets/field-notes/hello-again.webp"
featuredImageAlt: "Baby Donkey Kong plushie sitting on a laptop keyboard, facing a screen with this post open in VS Code"
draft: true
---

In late December of 2011, I was spending my first winter in Winnipeg. Getting settled in my first full-time job as a web developer in a small design agency in the Exchange, hanging out with a group of newfound friends and getting acclimatized to the weather, I figured the time was ripe to restart blogging after a few years' break. So many things had happened since I stopped blogging in university: thesis, graduation, first job, work stress, migration to Canada. It had been a whirlwind. My life in Canada has been a rollercoaster ride as well - and fifteen years later, I'm ready to try again.

I've already established a proper professional web presence since 2024 when I used this site as practice to learn React. It works for the most part, but the more I worked on it the more I realized React felt overkill for a simple website. Search engines cannot reliably crawl it due to its heavy reliance on JavaScript, and then we have the dependency maintenance. I later noticed that React works best with web-based applications that require heavy user interaction as it worked well with my PMC Planner and theMainframe projects. 

I was unemployed in 2024 after being made redundant at my previous gig, and in an attempt to upskill, I fast-tracked this site's development to put my name back out there, and I didn't have detailed information about the portfolio projects that I was presenting on the site. At the time it was mostly a simple grid of projects, a screenshot, basic description and the tech stack. Blogs were done via Sanity.io but I had a difficult time learning how to deal with Portable Text and ended up not blogging as much.

I then turned my direction into server-side rendering (SSR) and tried my hand at Next.js, but I encountered another roadblock. Being new to React at the time, I thought it was a simple conversion task - I was wrong. At the same time, I had to learn CSS modules, which broke many of my styles when I tried tinkering with it, and I eventually gave up. At one point it got me questioning, *isn't SSR pretty much PHP?*

Next thing I knew I was digging through my backup files and stumbled across my old files from university dating back to 2005 and unearthed the first few iterations of my first blog! It wasn't just nostalgia. I remembered the excitement of publishing my very first PHP project - a simple personal site with blog files composed of includes. I looked at the data structures and how I dealt with the limits of what I knew. I didn't let it stop me. I didn't know how to use a database to store blog entries? I remembered in uni it was recently taught to us that two-dimensional arrays are technically tables -- use PHP arrays! Where do I save comments? What's stopping me from writing to a text file in place of a DB? The Internet didn't have many resources back in the day, but it reminded me that I didn't need to stop; I only needed to be a bit creative. Soon after, the next iterations added MySQL and more advanced design techniques, and then moved on to advanced CSS and even a custom WP theme. Looking back, I was always learning something new - and my website grew alongside me all this time. So why stop now?

Back in 2019, I attended a [GatsbyJS workshop](/field-notes/getting-my-hands-dirty-with-gatsbyjs/); it uses JSX just like React and it "compiles" content into static HTML files. GraphQL had a steep learning curve, so I kept looking, and I stumbled onto Astro. It's pretty much like Gatsby, but I can rely on my basic React to be able to rebuild my site into static HTML with little overhead. Not exactly SSR, but pretty close... it's like pre-rendered PHP!

I began building the Astro version from the ground up in the summer of 2025 and figured I'd now address what's missing on my current website - I planned on providing each project its own individual page showcasing its conception, features and how it works; together with updating my profile and other relevant information from the 2024 build. Unlike GraphQL, I was able to pick up the concept of Astro's Content Collections faster, and with the help of modern LLM tools, I was able to import my old WP and Sanity blog content and fold them into the Astro version of the website. 

The project was gaining momentum until the winter of 2025 when work got busy and I ran out of energy, and what was supposed to be a few weeks' break turned into months. And when I finally got back into it, it felt overwhelming like maybe I'd gone too big too soon. Most styles were all over the place, and I had nothing to write about. Many pages had placeholder text, and I'd forgotten what was supposed to go there. I had a nice bento design system but it was inconsistent across the website. Crazy how I started seeing things differently after stepping back from it for a while.

But this time, I used the reset as the chance to be motivated like I did in 2024. I'm still growing and trying to learn new things and my online presence was out of sync, and this was my chance to work on it! Figured I'd keep whatever content I had but start with a design-only approach. Unlike before where I designed *while* I built, and with the help of an LLM, I redesigned and kept the bento layout but I went through each and every section of the site and designed a coherent design system around it first. I addressed typography, colour schemes, bento behaviours and design elements I wanted to keep. Only then did it click into place and I got the ball rolling again! 

That surge of fresh motivation prompted me to finally give this project its official codename: Project Kizuna, a Japanese word meaning *bond* - bringing together my past, present, and future.

During the project's refresh, I finally started writing content for the projects section. I wrote detailed information for the [PMC Planner](/projects/pmc-planner/), [theMainframe](/projects/the-mainframe/) and even the [300 Main Kiosk](/projects/300-main-kiosk/), which I've never even documented before! I revisited and gave the previous stale information on the other parts of the website a much-needed touch-up as well.

And now that we have 2.0, I am consciously making the intent to give it the same care I did with my earlier websites. This project is an ongoing work where I will apply everything I've been learning, write about my travels and adventures, document my discoveries as I learn to improve on my React and NodeJS with my side projects, and use it as a canvas for thoughts and ideas... in the hopes that this project helps me in my long-term career plans as well as being an outlet for things I can bring to life.

If you're reading this, thank you for sticking around. The future is uncertain, but I'm making a more deliberate effort this time. I guess 2005 me is still here... just encountering a bit of a curve. I won't stop, I'll just be a bit more creative, exactly how I did it last time. 😉