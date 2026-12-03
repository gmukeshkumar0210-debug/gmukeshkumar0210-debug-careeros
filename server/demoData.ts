import type { DiscoveryResult, Roadmap, WeeklyPlan } from "../shared/career";

/**
 * Pre-generated results for the built-in "Demo student".
 * Regenerate with: npx tsx server/scripts/warmDemo.ts
 * The demo button then walks the full journey instantly, without waiting for Gemini.
 */
export type DemoCache = {
  student: string;
  generatedAt: string;
  discovery: DiscoveryResult;
  roadmaps: Record<string, Roadmap>;
  weekly: WeeklyPlan;
};

export const demoCache: DemoCache | null = {
  "student": "Ananya",
  "generatedAt": "2026-12-03T14:37:09.631Z",
  "discovery": {
    "headline": "You are a creative builder driven by technology",
    "greeting": "Hi Ananya, welcome to your career roadmap!",
    "summary": "Your profile shows a rare and powerful blend of artistic flair and tech curiosity. You learn best by building real things and already dream of running your own creative studio.",
    "radar": [
      {
        "axis": "Logic & Maths",
        "value": 68
      },
      {
        "axis": "Creativity",
        "value": 95
      },
      {
        "axis": "Technology",
        "value": 90
      },
      {
        "axis": "People",
        "value": 60
      },
      {
        "axis": "Hands-on",
        "value": 92
      },
      {
        "axis": "Impact",
        "value": 78
      }
    ],
    "paths": [
      {
        "id": "game-designer-developer",
        "title": "Game Designer & Indie Studio Founder",
        "tagline": "Craft interactive gaming worlds and turn your vision into an independent studio.",
        "emoji": "🎮",
        "category": "Technology & Design",
        "isEmerging": true,
        "fitScore": 96,
        "why": "You love gaming, drawing, and coding, which are the exact core ingredients of game production. You also want to launch your own studio in five years, and the gaming industry rewards hands-on creators who can build their own prototypes.",
        "whyPoints": [
          {
            "answer": "Coding or gaming",
            "link": "Playing and breaking down games gives you natural instincts for gameplay rules and mechanics."
          },
          {
            "answer": "Jump into a project and learn by doing",
            "link": "Game development is best learned by building quick game jams and interactive playable demos."
          },
          {
            "answer": "Design apps and games people love using, and start my own studio.",
            "link": "This path directly fulfills your dream of launching a creative gaming venture of your own."
          }
        ],
        "stream": {
          "name": "MPC",
          "subjects": "Mathematics, Physics, Chemistry with Computer Science or Informatics Practices",
          "note": "Target B.Tech in Computer Science or Game Development via JEE Main or specialized exams like UCEED."
        },
        "focusSubjects": [
          "Computer Science",
          "Mathematics",
          "Physics"
        ],
        "skills": [
          "Unity or Godot game engine basics",
          "C# or Python scripting",
          "2D pixel art and asset creation",
          "Game mechanics design"
        ],
        "dayInLife": "You sketch character levels on paper, write gameplay code in a game engine, and playtest physics mechanics with your team.",
        "salary": "approx. ₹5 LPA to ₹10 LPA for entry-level developers",
        "growth": "India's gaming sector is growing rapidly with rising demand for homegrown game studios and original titles."
      },
      {
        "id": "ui-ux-product-designer",
        "title": "UI/UX & Digital Product Designer",
        "tagline": "Design slick, user-friendly mobile apps that millions love opening every day.",
        "emoji": "📱",
        "category": "Design",
        "isEmerging": true,
        "fitScore": 93,
        "why": "You love sketching out ideas and making apps look clean and exciting. This role lets you lead digital tech products through art and human psychology without heavy engineering.",
        "whyPoints": [
          {
            "answer": "Drawing and designing",
            "link": "Visual taste and layout skills are the foundation of beautiful app interfaces."
          },
          {
            "answer": "Look up ideas and sketch a few options",
            "link": "Rapid wireframing and sketching alternatives is exactly how UX designers brainstorm every screen."
          },
          {
            "answer": "Creative — ideas, design, stories",
            "link": "User experience design focuses on understanding user stories and shaping effortless digital journeys."
          }
        ],
        "stream": {
          "name": "Commerce with Applied Maths",
          "subjects": "Applied Mathematics, Informatics Practices, Business Studies, Accountancy, English",
          "note": "Prepare for national design entrance tests like UCEED, NID DAT, or undergraduate design degrees."
        },
        "focusSubjects": [
          "Applied Mathematics",
          "Informatics Practices",
          "Art & Design"
        ],
        "skills": [
          "Figma interface design",
          "Rapid pen-and-paper wireframing",
          "User testing and interviews",
          "Design systems and typography"
        ],
        "dayInLife": "You brainstorm user flows with sticky notes, create interactive app mockups in Figma, and test them with real users for feedback.",
        "salary": "approx. ₹6 LPA to ₹12 LPA for junior product designers",
        "growth": "Every tech startup and brand needs top-tier UX talent to keep users glued to their apps."
      },
      {
        "id": "creative-technologist",
        "title": "Creative Technologist & AI Media Specialist",
        "tagline": "Blend generative AI, code, and digital art to build the future of visual media.",
        "emoji": "🤖",
        "category": "Emerging Tech",
        "isEmerging": true,
        "fitScore": 88,
        "why": "You said you want to change the world through new technology and AI while staying creative. As a creative technologist, you will use AI models and creative code to produce next-generation interactive visual experiences.",
        "whyPoints": [
          {
            "answer": "New technology and AI",
            "link": "You can harness emerging AI models directly to invent new creative tools and artistic experiences."
          },
          {
            "answer": "Drawing, designing or editing videos",
            "link": "Your multimedia eye allows you to blend video, animation, and algorithmic effects seamlessly."
          },
          {
            "answer": "It's okay when explained well",
            "link": "Creative coding uses visual, intuitive math like geometry and vectors rather than dry theory."
          }
        ],
        "stream": {
          "name": "MPC",
          "subjects": "Mathematics, Physics, Chemistry, Computer Science",
          "note": "Aim for interdisciplinary design and tech degrees like B.Des in Interactive Media or B.Tech in Creative Computing."
        },
        "focusSubjects": [
          "Computer Science",
          "Mathematics",
          "English"
        ],
        "skills": [
          "Creative coding with p5.js or Processing",
          "Generative AI video and image workflows",
          "Video editing and motion design",
          "Basic Python automation"
        ],
        "dayInLife": "You write code to generate dynamic visual effects, train custom AI image prompts for client brands, and showcase interactive tech art.",
        "salary": "approx. ₹5.5 LPA to ₹11 LPA for junior creative technologists",
        "growth": "Advertising agencies, media houses, and tech firms in India are urgently hiring talent who bridge the gap between creative art and AI tech."
      }
    ],
    "tip": "Download Figma or Godot this weekend and spend three hours building your very first one-screen mini project."
  },
  "roadmaps": {
    "game-designer-developer": {
      "pathTitle": "Game Designer & Indie Studio Founder",
      "overview": "This balanced roadmap blends solid MPC academics with practical game development and visual design skills. You will progress from building simple 2D game prototypes to completing a professional degree and launching your indie studio.",
      "phases": [
        {
          "id": "phase-this-month",
          "title": "This month",
          "timeframe": "Next 30 Days",
          "horizon": "short",
          "summary": "Set up your tools, master basic game scripting, and build your very first playable 2D game demo.",
          "milestones": [
            {
              "id": "ms-learn-godot-python",
              "title": "Learn GDScript and Engine Basics",
              "detail": "Understand node-based game logic and basic scripting to control player movement.",
              "type": "skill",
              "duration": "2 weeks",
              "resource": "freeCodeCamp Godot Beginner Course on YouTube",
              "points": 20
            },
            {
              "id": "ms-pixel-art-design",
              "title": "Create 2D Game Assets",
              "detail": "Draw a main character sprite and basic tilemap environment using free pixel art tools.",
              "type": "skill",
              "duration": "1 week",
              "resource": "Pixel Pete YouTube Channel and Lospec",
              "points": 15
            },
            {
              "id": "ms-flappy-or-platformer-demo",
              "title": "Build a Playable 2D Prototype",
              "detail": "Combine your custom art and code to create a playable single-level 2D platformer.",
              "type": "project",
              "duration": "1 week",
              "resource": "Itch.io Developer Guides",
              "points": 30
            }
          ]
        },
        {
          "id": "phase-class-11-12",
          "title": "Class 11-12",
          "timeframe": "2 Years",
          "horizon": "short",
          "summary": "Balance your MPC stream board studies while building a game portfolio and preparing for key entrance exams.",
          "milestones": [
            {
              "id": "ms-mpc-boards",
              "title": "Complete Class 12 in MPC Stream",
              "detail": "Finish Senior Secondary with Maths, Physics, and Computer Science to keep tech and design degrees open.",
              "type": "qualification",
              "duration": "2 years",
              "resource": "CBSE or State Board Curriculum",
              "points": 40
            },
            {
              "id": "ms-game-engine-cert",
              "title": "Earn Unity or C# Certification",
              "detail": "Get recognized certification in foundational game programming to validate your technical ability.",
              "type": "certification",
              "duration": "3 months",
              "resource": "Coursera or Unity Learn Free Pathways",
              "points": 35
            },
            {
              "id": "ms-entrance-exams",
              "title": "Appear for JEE Main and UCEED",
              "detail": "Take JEE Main for B.Tech Computer Science and UCEED for top design institutes.",
              "type": "exam",
              "duration": "6 months",
              "resource": "National Testing Agency (NTA) and IIT Bombay UCEED Official Portals",
              "points": 45
            },
            {
              "id": "ms-game-jam-entry",
              "title": "Publish Games in Online Game Jams",
              "detail": "Form a small team or work solo to build and publish mini-games within a 48-hour challenge.",
              "type": "project",
              "duration": "1 month",
              "resource": "Global Game Jam or itch.io Game Jams",
              "points": 30
            }
          ]
        },
        {
          "id": "phase-after-class-12",
          "title": "After Class 12",
          "timeframe": "Year 1 to Year 3",
          "horizon": "long",
          "summary": "Pursue your undergraduate degree while mastering production pipelines, 3D graphics, and game physics.",
          "milestones": [
            {
              "id": "ms-btech-or-bdes",
              "title": "Pursue B.Tech CSE or B.Des in Game Design",
              "detail": "Join a degree program that covers software engineering, AI, and creative digital media.",
              "type": "qualification",
              "duration": "4 years",
              "resource": "IITs, IIITs, UPES, or Top State Engineering Colleges",
              "points": 50
            },
            {
              "id": "ms-game-mechanics-advanced",
              "title": "Master 3D Game Pipelines & AI",
              "detail": "Learn 3D modeling in Blender and enemy AI state machines inside Unreal Engine or Unity.",
              "type": "skill",
              "duration": "6 months",
              "resource": "NPTEL Computer Graphics Course and Unreal Engine Documentation",
              "points": 35
            },
            {
              "id": "ms-studio-internship",
              "title": "Complete Game Studio Internship",
              "detail": "Work as a junior game designer or programmer at an Indian game development studio.",
              "type": "experience",
              "duration": "3 months",
              "resource": "Internshala or LinkedIn Jobs India",
              "points": 40
            }
          ]
        },
        {
          "id": "phase-years-1-5",
          "title": "Years 1-5",
          "timeframe": "Years 3 to 5",
          "horizon": "long",
          "summary": "Gain professional industry experience, build a commercial title, and officially launch your indie game studio.",
          "milestones": [
            {
              "id": "ms-commercial-indie-project",
              "title": "Develop and Launch a Commercial Game",
              "detail": "Design, produce, and publish an original title on Steam, Google Play, or console stores.",
              "type": "project",
              "duration": "1.5 years",
              "resource": "Steamworks Developer Portal and Google Play Console",
              "points": 50
            },
            {
              "id": "ms-fulltime-studio-role",
              "title": "Work as Mid-level Game Designer",
              "detail": "Gain practical experience in live operations and economy design earning ₹6,00,000 to ₹12,00,000 per year.",
              "type": "experience",
              "duration": "2 years",
              "resource": "Indian Gaming Studios such as Nautilus Mobile, SuperGaming, or Moonfrog",
              "points": 45
            },
            {
              "id": "ms-found-indie-studio",
              "title": "Incorporate Your Own Indie Game Studio",
              "detail": "Register a private limited game studio, assemble core team members, and seek publisher funding.",
              "type": "experience",
              "duration": "1 year",
              "resource": "Startup India Initiative and IndiaJoy Gaming Conferences",
              "points": 50
            }
          ]
        }
      ],
      "alternatives": [
        {
          "title": "UI/UX & Product Designer",
          "why": "It uses your love for drawing and design to build intuitive apps and websites without heavy game engine math.",
          "stream": "Any stream (Arts, Commerce, or MPC) with NID DAT or UCEED"
        },
        {
          "title": "Creative Technologist & AI Media Artist",
          "why": "It matches your excitement for new AI technology by combining creative coding, art, and interactive software.",
          "stream": "MPC (Mathematics, Physics, Chemistry with Computer Science)"
        }
      ],
      "encouragement": "You already have the rare mix of artistic creativity and tech curiosity to build worlds people will love playing!",
      "focus": "balanced"
    },
    "ui-ux-product-designer": {
      "pathTitle": "UI/UX & Digital Product Designer",
      "overview": "This roadmap turns your love for sketching, technology, and gaming into high-impact digital product design skills. You will balance your Class 11-12 Commerce and Applied Maths studies with practical design tools and entrance exam preparation.",
      "phases": [
        {
          "id": "phase-this-month",
          "title": "This month",
          "timeframe": "Next 30 Days",
          "horizon": "short",
          "summary": "Take your natural sketching habit onto digital screens and master the core tool used by product designers.",
          "milestones": [
            {
              "id": "learn-figma-basics",
              "title": "Master Figma Core Tools",
              "detail": "Learn frames, shapes, auto-layout, and typography to turn paper doodles into clean screen designs.",
              "type": "skill",
              "duration": "2 weeks",
              "resource": "freeCodeCamp YouTube channel",
              "points": 15
            },
            {
              "id": "starter-redesign-project",
              "title": "Redesign a Mobile Game Menu",
              "detail": "Sketch 3 layout ideas on paper, pick the best one, and design a 3-screen interactive game menu in Figma.",
              "type": "project",
              "duration": "2 weeks",
              "resource": "Figma community files and tutorials",
              "points": 25
            },
            {
              "id": "design-thinking-foundations",
              "title": "Learn Everyday Design Thinking",
              "detail": "Understand how to interview friends about their app habits and identify everyday usability problems.",
              "type": "skill",
              "duration": "1 week",
              "resource": "Interaction Design Foundation open articles",
              "points": 15
            }
          ]
        },
        {
          "id": "phase-class-11-12",
          "title": "Class 11-12",
          "timeframe": "2 Years",
          "horizon": "long",
          "summary": "Complete Commerce with Applied Maths while building your design portfolio and preparing for top Indian design entrance exams.",
          "milestones": [
            {
              "id": "commerce-applied-maths",
              "title": "Class 12 Commerce with Applied Maths",
              "detail": "Complete your senior secondary board exams with strong marks in Applied Maths and Informatics Practices.",
              "type": "qualification",
              "duration": "2 years",
              "resource": "CBSE or State Board curriculum via NCERT and SWAYAM",
              "points": 40
            },
            {
              "id": "google-ux-cert",
              "title": "Google UX Design Professional Certificate",
              "detail": "Learn wireframing, user research, and prototyping through structured case studies that build your foundation.",
              "type": "certification",
              "duration": "6 months",
              "resource": "Coursera financial aid option",
              "points": 35
            },
            {
              "id": "design-entrance-prep",
              "title": "Prepare for UCEED and NID DAT",
              "detail": "Practice visual reasoning, perspective drawing, and creative problem solving for national design entrance tests.",
              "type": "exam",
              "duration": "1 year",
              "resource": "UCEED and NID official previous question papers",
              "points": 45
            },
            {
              "id": "case-study-project",
              "title": "Build a Community Study App Case Study",
              "detail": "Design an end-to-end app from user interviews and sketches to finished Figma prototypes and user testing.",
              "type": "project",
              "duration": "2 months",
              "resource": "Behance student portfolio showcases",
              "points": 30
            }
          ]
        },
        {
          "id": "phase-after-class-12",
          "title": "After Class 12",
          "timeframe": "Year 1-3 Post-12th",
          "horizon": "long",
          "summary": "Enter a dedicated design degree or related undergraduate programme, secure internships, and publish client-ready case studies.",
          "milestones": [
            {
              "id": "bdes-undergraduate-degree",
              "title": "Bachelor of Design (B.Des)",
              "detail": "Enroll in an undergraduate design programme specializing in Interaction Design, Digital Product Design, or Communication Design.",
              "type": "qualification",
              "duration": "4 years",
              "resource": "National Institutes like NID, IITs via UCEED, or leading universities",
              "points": 50
            },
            {
              "id": "first-startup-internship",
              "title": "Product Design Internship",
              "detail": "Work directly with developers and product managers at an Indian tech startup to design real app features.",
              "type": "experience",
              "duration": "3 months",
              "resource": "Internshala and LinkedIn Jobs",
              "points": 40
            },
            {
              "id": "design-systems-mastery",
              "title": "Master Design Systems and Tokens",
              "detail": "Learn how to build scalable UI component libraries that software engineers can translate directly into code.",
              "type": "skill",
              "duration": "3 months",
              "resource": "freeCodeCamp and web.dev",
              "points": 30
            }
          ]
        },
        {
          "id": "phase-years-1-5",
          "title": "Years 1-5",
          "timeframe": "Years 3 to 5",
          "horizon": "long",
          "summary": "Step into a full-time product design role, take on freelance accounts, and lay the foundation for your own design studio.",
          "milestones": [
            {
              "id": "associate-product-designer",
              "title": "Full-Time UI/UX Product Designer",
              "detail": "Lead user experience for consumer apps and games with a starting salary between ₹6,00,000 and ₹12,00,000 per year.",
              "type": "experience",
              "duration": "2 years",
              "resource": "Direct tech company hiring portals and angel networks",
              "points": 45
            },
            {
              "id": "freelance-client-work",
              "title": "Freelance App and Game Interface Projects",
              "detail": "Deliver end-to-end design solutions for early-stage founders to master client handling, pricing, and project delivery.",
              "type": "experience",
              "duration": "1 year",
              "resource": "Dribbble Jobs and independent client outreach",
              "points": 35
            },
            {
              "id": "launch-design-studio",
              "title": "Bootstrap Your Boutique Design Studio",
              "detail": "Partner with developer friends to offer complete digital product design and branding for new tech startups.",
              "type": "project",
              "duration": "Ongoing",
              "resource": "Startup India hub and peer design communities",
              "points": 50
            }
          ]
        }
      ],
      "alternatives": [
        {
          "title": "Game UI & 2D Game Artist",
          "why": "It blends your passion for gaming, drawing, and coding by designing menus, game assets, and in-game heads-up displays.",
          "stream": "Commerce with Applied Maths or Arts with Multimedia"
        },
        {
          "title": "Creative Front-End Developer",
          "why": "It connects your visual design taste directly with code, letting you build the animations and web interfaces you draw.",
          "stream": "Commerce with Informatics Practices or MPC"
        },
        {
          "title": "Brand & Communication Designer",
          "why": "It focuses purely on visual storytelling, logos, typography, and marketing visuals without needing deep data analytics.",
          "stream": "Arts/Humanities or Commerce"
        }
      ],
      "encouragement": "Your sketchpad is your superpower, and great digital products always start with a simple drawing.",
      "focus": "balanced"
    },
    "creative-technologist": {
      "pathTitle": "Creative Technologist & AI Media Specialist Roadmap",
      "overview": "This roadmap blends your natural drawing and video editing skills with coding to build engaging apps, games, and AI media. It balances your school academics in Class 11-12 with hands-on creative experiments and design entrance prep so you can launch your own creative studio.",
      "phases": [
        {
          "id": "phase-this-month",
          "title": "This month",
          "timeframe": "Next 30 days",
          "horizon": "short",
          "summary": "Try creative coding and test generative AI tools while sketching ideas for your very first interactive digital mini-project.",
          "milestones": [
            {
              "id": "learn-p5js-basics",
              "title": "Learn visual coding with p5.js",
              "detail": "Understand how to draw shapes, mix colours, and respond to mouse clicks using simple JavaScript.",
              "type": "skill",
              "duration": "2 weeks",
              "resource": "The Coding Train YouTube channel by Daniel Shiffman",
              "points": 20
            },
            {
              "id": "explore-generative-ai-media",
              "title": "Experiment with AI image and video tools",
              "detail": "Practice writing text prompts to generate concept art and storyboard a 10-second video clip.",
              "type": "skill",
              "duration": "1 week",
              "resource": "freeCodeCamp prompt engineering video tutorials",
              "points": 15
            },
            {
              "id": "build-interactive-poster",
              "title": "Build your first interactive digital poster",
              "detail": "Combine your hand-drawn sketches with p5.js code so the visual reacts whenever a user moves the mouse.",
              "type": "project",
              "duration": "1 week",
              "resource": "OpenProcessing online creative coding community",
              "points": 30
            }
          ]
        },
        {
          "id": "phase-class-11-12",
          "title": "Class 11-12",
          "timeframe": "2 years",
          "horizon": "short",
          "summary": "Study MPC with Computer Science while building design entrance aptitude and crafting your personal creative portfolio.",
          "milestones": [
            {
              "id": "complete-class-12-mpc",
              "title": "Pass Class 12 with MPC and Computer Science",
              "detail": "Build a strong foundation in Mathematics, Physics, and Python programming through your board syllabus.",
              "type": "qualification",
              "duration": "2 years",
              "resource": "NCERT textbooks and Khan Academy",
              "points": 40
            },
            {
              "id": "prep-uceed-nid-exams",
              "title": "Prepare for UCEED and NID DAT design exams",
              "detail": "Sharpen your observation, perspective sketching, and visual problem-solving skills for top design institutes.",
              "type": "exam",
              "duration": "1 year",
              "resource": "UCEED official website past question papers and Kaphal Studio tutorials",
              "points": 35
            },
            {
              "id": "earn-python-certificate",
              "title": "Earn a foundational Python certification",
              "detail": "Learn core programming logic to automate media tasks and prepare for AI development.",
              "type": "certification",
              "duration": "8 weeks",
              "resource": "Programming for Everybody on Coursera or NPTEL Joy of Computing using Python",
              "points": 25
            },
            {
              "id": "create-mini-game-project",
              "title": "Build a playable 2D game prototype",
              "detail": "Design original game characters, record sound effects, and write the gameplay code in Godot or Unity.",
              "type": "project",
              "duration": "2 months",
              "resource": "Brackeys archive and Clear Code channel on YouTube",
              "points": 45
            }
          ]
        },
        {
          "id": "phase-after-class-12",
          "title": "After Class 12",
          "timeframe": "Years 1 to 3",
          "horizon": "long",
          "summary": "Pursue an interdisciplinary degree in Interaction Design or Creative Computing while freelancing and collaborating.",
          "milestones": [
            {
              "id": "join-interactive-design-degree",
              "title": "Enroll in a B.Des in Interactive Media or B.Tech in Computer Science",
              "detail": "Gain deep hands-on training in user experience, generative media, and digital software design.",
              "type": "qualification",
              "duration": "4 years",
              "resource": "Central and state design colleges via UCEED, NID, or JEE",
              "points": 50
            },
            {
              "id": "take-ai-media-internship",
              "title": "Complete a design and creative tech internship",
              "detail": "Work with a gaming studio, design agency, or tech startup to build user interfaces and interactive visuals.",
              "type": "experience",
              "duration": "3 months",
              "resource": "Internshala and college placement cell",
              "points": 35
            },
            {
              "id": "publish-interactive-app-case-study",
              "title": "Publish a mobile app or game case study",
              "detail": "Document your user research, wireframes, code, and user feedback into a polished public case study.",
              "type": "project",
              "duration": "6 months",
              "resource": "Behance and GitHub Pages",
              "points": 40
            }
          ]
        },
        {
          "id": "phase-years-1-5",
          "title": "Years 1-5",
          "timeframe": "Years 3 to 5",
          "horizon": "long",
          "summary": "Work on commercial interactive projects, build your industry reputation, and lay the groundwork for your own indie studio.",
          "milestones": [
            {
              "id": "work-as-creative-technologist",
              "title": "Work as a Creative Technologist or UI/UX Game Designer",
              "detail": "Lead real-world interactive projects and earn between 6 to 12 Lakhs rupees per year in the industry.",
              "type": "experience",
              "duration": "2 years",
              "resource": "LinkedIn jobs and angel.co startup networks",
              "points": 40
            },
            {
              "id": "launch-indie-creative-studio",
              "title": "Launch your own indie game and app studio",
              "detail": "Team up with fellow creators to publish your own digital products and take on boutique client projects.",
              "type": "project",
              "duration": "1 year",
              "resource": "Startup India portal and itch.io indie creator platform",
              "points": 50
            },
            {
              "id": "master-advanced-generative-ai",
              "title": "Master custom AI pipelines and real-time 3D",
              "detail": "Learn to fine-tune open-source AI models and combine them with 3D engines for next-generation visuals.",
              "type": "skill",
              "duration": "6 months",
              "resource": "Hugging Face tutorials and Blender open-source community",
              "points": 30
            }
          ]
        }
      ],
      "alternatives": [
        {
          "title": "UI/UX & Product Designer",
          "why": "Focuses heavily on visual design, sketching user flows, and making apps intuitive, while still collaborating with tech teams.",
          "stream": "MPC, MEC, or Arts with Design foundation"
        },
        {
          "title": "Indie Game Developer",
          "why": "Combines your love for art, coding, and storytelling to build playable worlds and apps that players love.",
          "stream": "MPC with Computer Science"
        },
        {
          "title": "Motion Graphics & AI Video Artist",
          "why": "Lets you focus on video editing, 3D animations, and AI visual effects for films, music videos, and digital marketing.",
          "stream": "Any stream with a diploma or degree in Animation and VFX"
        }
      ],
      "encouragement": "Your blend of coding brain and artist eyes is rare, so keep building what you imagine!",
      "focus": "balanced"
    }
  },
  "weekly": {
    "theme": "First steps in Godot and GDScript movement",
    "motivation": "Ananya, every great indie studio begins with a single playable character moving across the screen, and you are building yours this week.",
    "tasks": [
      {
        "id": "install-godot-setup",
        "kind": "learn",
        "title": "Install Godot 4 and set up your workspace",
        "why": "Your milestone is to master GDScript basics, and Godot is lightweight, free, and beginner friendly.",
        "action": "Download Godot 4 engine from godotengine.org and create a new empty 2D project named MyFirstGame.",
        "minutes": 30
      },
      {
        "id": "gdscript-syntax-basics",
        "kind": "learn",
        "title": "Learn variables and functions in GDScript",
        "why": "Since you like coding and learn fastest by doing, writing simple scripts will connect your math logic to game controls.",
        "action": "Watch a 20-minute beginner GDScript tutorial on YouTube and write a basic script that prints messages to the console.",
        "minutes": 45
      },
      {
        "id": "sketch-player-sprite",
        "kind": "learn",
        "title": "Draw your main character sprite in Piskel",
        "why": "People know you are great at drawing, so creating your own 2D art makes this game truly yours.",
        "action": "Open the free web tool piskelapp.com and draw a 32x32 pixel character with 2 simple animation frames, then export as PNG.",
        "minutes": 60
      },
      {
        "id": "script-player-movement",
        "kind": "project",
        "title": "Make your custom character walk with arrow keys",
        "why": "You want to build games people love playing, and smooth player movement is the foundation of fun mechanics.",
        "action": "Attach a CharacterBody2D node in Godot, import your sprite, and write GDScript code to move the character left, right, up, and down.",
        "minutes": 90
      },
      {
        "id": "explore-gmtk-game-jam",
        "kind": "opportunity",
        "title": "Explore beginner game jams on itch.io",
        "why": "To start your own indie studio in 5 years, joining free community game jams is the best way to get real feedback.",
        "action": "Go to itch.io/jams, browse the upcoming beginner jams like GMTK or Mini Jam, and bookmark one to enter later this year.",
        "minutes": 30
      }
    ],
    "projectStep": {
      "title": "Playable 2D Character Controller",
      "detail": "Import your custom pixel art sprite into Godot and program four-direction movement using GDScript. Test running your character across an open screen with zero errors.",
      "share": "Record a 10-second screen video of your character moving and share it on the CareerOS community feed or with a friend."
    },
    "nextAfterDone": "Tick off your first milestone on CareerOS and get ready to add collision boxes and walls to your game screen next week."
  }
};
