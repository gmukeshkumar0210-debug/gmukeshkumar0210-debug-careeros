import type {
  DiscoveryResult,
  OpportunityResult,
  Roadmap,
  WeeklyPlan,
} from "../shared/career";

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
  opportunities: Record<string, OpportunityResult>;
  weekly: WeeklyPlan;
};

export const demoCache: DemoCache | null = {
  "student": "Ananya",
  "generatedAt": "2026-12-03T13:13:14.008Z",
  "discovery": {
    "greeting": "Hi Ananya! Welcome to your personalized career roadmap.",
    "summary": "Your answers show a rare mix of visual artistry, tech curiosity, and an entrepreneurial spark. You learn best by building real things, which makes you a natural creator for India's digital future.",
    "paths": [
      {
        "id": "ui-ux-product-designer",
        "title": "UI/UX & Digital Product Designer",
        "tagline": "Design mobile apps and web platforms people love to use every day.",
        "emoji": "🎨",
        "category": "Design",
        "isEmerging": true,
        "fitScore": 96,
        "why": "You love drawing and designing, but you also want to build things people can actually touch and use. You enjoy sketching out options when solving problems, which is the exact everyday routine of a product designer.",
        "whyPoints": [
          {
            "answer": "Drawing and designing",
            "link": "UI/UX turns your visual talent into creating intuitive screens, icons, and interactive digital interfaces."
          },
          {
            "answer": "Look up ideas and sketch a few options",
            "link": "User experience design begins with wireframing and sketching rough layout ideas before building the final app."
          },
          {
            "answer": "Making something people can see and use",
            "link": "Product designers directly shape the websites and apps that millions of everyday users interact with."
          }
        ],
        "stream": {
          "name": "Arts/Humanities",
          "subjects": "Design, Fine Arts, Psychology, Computer Applications or Multimedia",
          "note": "Prepare for national design entrance tests like UCEED and NID DAT after Class 12."
        },
        "focusSubjects": [
          "Art and Design",
          "Computer Applications",
          "Psychology",
          "English"
        ],
        "skills": [
          "Figma",
          "Wireframing",
          "User research",
          "Visual storytelling"
        ],
        "dayInLife": "You sketch ideas on a tablet, turn them into clickable prototypes on Figma, and test them with real users to make an app easy to navigate.",
        "salary": "approx. ₹6 LPA - ₹10 LPA starting out",
        "growth": "With every Indian business moving to mobile apps and websites, skilled digital product designers are in massive demand."
      },
      {
        "id": "game-designer-developer",
        "title": "Game Designer & Interactive Media Developer",
        "tagline": "Blend coding, visuals, and story to craft playable video game worlds.",
        "emoji": "🎮",
        "category": "Technology",
        "isEmerging": true,
        "fitScore": 92,
        "why": "You spend your free time coding, gaming, and editing videos. You love creative work with a tech angle, and game design gives you total freedom to bring imaginary worlds to life.",
        "whyPoints": [
          {
            "answer": "Coding or gaming",
            "link": "Building games requires both an understanding of gamer psychology and the technical ability to script gameplay logic."
          },
          {
            "answer": "Creative — ideas, design, stories",
            "link": "Game designers spend their time imagining characters, game rules, levels, and story arcs."
          },
          {
            "answer": "Jump into a project and learn by doing",
            "link": "Game development is best learned by building quick indie games and prototypes during weekend game jams."
          }
        ],
        "stream": {
          "name": "MPC",
          "subjects": "Maths, Physics, Chemistry, Computer Science",
          "note": "Aim for a B.Tech in Computer Science or Game Tech via JEE Main or university design exams."
        },
        "focusSubjects": [
          "Computer Science",
          "Mathematics",
          "Physics"
        ],
        "skills": [
          "Unity or Unreal Engine",
          "C# or Python",
          "Basic 3D modeling",
          "Sound and video editing"
        ],
        "dayInLife": "You write code to give a player character powers, design a challenging puzzle level, and test it with your team to see if it is fun.",
        "salary": "approx. ₹5 LPA - ₹9 LPA starting out",
        "growth": "India's gaming and esports industry is multiplying rapidly, creating thousands of new roles for native game creators and studios."
      },
      {
        "id": "creative-tech-entrepreneur",
        "title": "Creative Tech & AI Venture Founder",
        "tagline": "Build your own startup creating modern digital and AI-driven products.",
        "emoji": "🚀",
        "category": "Business",
        "isEmerging": true,
        "fitScore": 88,
        "why": "You want to start your own thing in five years and use new technology and AI to change the world. By pairing creative design skills with business smarts, you can launch apps or digital products that solve real customer problems.",
        "whyPoints": [
          {
            "answer": "Starting my own thing",
            "link": "Founding a startup gives you full ownership over the ideas, products, and culture you build from scratch."
          },
          {
            "answer": "New technology and AI",
            "link": "Today's fastest-growing startups use AI tools and modern technology to solve everyday problems faster."
          },
          {
            "answer": "Drawing, designing or editing videos",
            "link": "Early-stage founders who can design their own branding, product mockups, and video demos save massive costs."
          }
        ],
        "stream": {
          "name": "Commerce with Applied Maths",
          "subjects": "Accountancy, Business Studies, Economics, Applied Mathematics, Informatics Practices",
          "note": "Look at B.Des, BBA in Digital Business, or BCA programs through CUET or university tests."
        },
        "focusSubjects": [
          "Applied Mathematics",
          "Business Studies",
          "Informatics Practices",
          "Economics"
        ],
        "skills": [
          "Product prototyping",
          "Prompt engineering with AI tools",
          "Basic financial modeling",
          "Pitching and public speaking"
        ],
        "dayInLife": "You brainstorm a new product feature with your co-founder, review user feedback, use AI tools to generate marketing visuals, and pitch your roadmap to potential clients.",
        "salary": "approx. ₹4 LPA - ₹8 LPA in early roles, or limitless upside based on startup success",
        "growth": "India boasts the world's third largest startup ecosystem, backed by government schemes, incubation centers, and angel funds for young tech innovators."
      }
    ],
    "tip": "Download Figma on your laptop this weekend, find an app you dislike, and try redesigning two of its screens your own way."
  },
  "roadmaps": {
    "ui-ux-product-designer": {
      "pathTitle": "UI/UX & Digital Product Designer Roadmap",
      "overview": "This roadmap turns your love for drawing, coding, and sketching options into a thriving career creating apps and websites people use every day. You will move from hands-on creative experiments in Class 11 to top design colleges and launching your own digital products.",
      "phases": [
        {
          "id": "phase-this-month",
          "title": "This month",
          "timeframe": "Next 30 days",
          "horizon": "short",
          "summary": "Try out basic UI design tools and rebuild an app screen you use every day.",
          "milestones": [
            {
              "id": "learn-figma-basics",
              "title": "Master Figma Fundamentals",
              "detail": "Learn how to use frames, shapes, typography, and color styles in Figma.",
              "type": "skill",
              "duration": "10 days",
              "resource": "Figma YouTube Channel beginner tutorials"
            },
            {
              "id": "redesign-favorite-app-screen",
              "title": "Redesign a Music or Gaming App Screen",
              "detail": "Pick one screen from an app you love, sketch two new ideas on paper, and recreate the best version in Figma.",
              "type": "project",
              "duration": "14 days",
              "resource": "Mobbin website for design inspiration"
            },
            {
              "id": "intro-to-ux-principles",
              "title": "Learn Core UX Laws",
              "detail": "Understand how real people navigate mobile screens and visual hierarchy.",
              "type": "skill",
              "duration": "6 days",
              "resource": "Laws of UX website"
            }
          ]
        },
        {
          "id": "phase-class-11-12",
          "title": "Class 11-12",
          "timeframe": "2 years",
          "horizon": "short",
          "summary": "Build strong creative fundamentals in school while practicing digital design and preparing for top design exams.",
          "milestones": [
            {
              "id": "complete-senior-secondary",
              "title": "Complete Class 12 with Arts or Computer Science",
              "detail": "Take Arts or Humanities with Computer Applications, Multimedia, or Applied Maths to balance tech and visual creativity.",
              "type": "qualification",
              "duration": "2 years",
              "resource": "CBSE or State Board curriculum"
            },
            {
              "id": "google-ux-certificate",
              "title": "Earn the Google UX Design Professional Certificate",
              "detail": "Learn wireframing, user research interviews, and interactive prototyping step-by-step.",
              "type": "certification",
              "duration": "6 months",
              "resource": "Coursera via Google Career Certificates"
            },
            {
              "id": "prepare-for-design-entrances",
              "title": "Prepare for UCEED and NID DAT",
              "detail": "Practice drawing, observation tests, spatial reasoning, and visual design problem solving.",
              "type": "exam",
              "duration": "1 year",
              "resource": "Official UCEED and NID past question papers"
            },
            {
              "id": "build-case-study-project",
              "title": "Design a Functional Web or App Prototype",
              "detail": "Solve a real daily problem for students by interviewing friends and designing a complete interactive clickable prototype.",
              "type": "project",
              "duration": "3 months",
              "resource": "freeCodeCamp YouTube design tutorials"
            }
          ]
        },
        {
          "id": "phase-after-class-12",
          "title": "After Class 12",
          "timeframe": "Months 1-12 after school",
          "horizon": "long",
          "summary": "Join a formal design or multimedia degree and secure your first practical design internship.",
          "milestones": [
            {
              "id": "join-bdes-degree",
              "title": "Enroll in a Bachelor of Design Program",
              "detail": "Join a B.Des in Interaction Design, Product Design, or Digital Media at institutes like IITs via UCEED, NID, or leading private design universities.",
              "type": "qualification",
              "duration": "4 years",
              "resource": "UCEED and NID DAT counseling portals"
            },
            {
              "id": "front-end-design-skill",
              "title": "Learn Basic HTML, CSS, and Design Systems",
              "detail": "Understand how developers turn your UI mockups into live working code to make collaboration effortless.",
              "type": "skill",
              "duration": "4 months",
              "resource": "freeCodeCamp Responsive Web Design Certification"
            },
            {
              "id": "first-startup-internship",
              "title": "Complete a Product Design Internship",
              "detail": "Work with an Indian tech startup to design live features and user interfaces for real paying customers.",
              "type": "experience",
              "duration": "3 months",
              "resource": "Internshala"
            }
          ]
        },
        {
          "id": "phase-years-1-5",
          "title": "Years 1-5",
          "timeframe": "Years 1 to 5",
          "horizon": "long",
          "summary": "Grow into a high-earning digital product designer and lay the foundation to launch your own design studio or tech product.",
          "milestones": [
            {
              "id": "junior-product-designer-job",
              "title": "Work as a Full-Time UI/UX or Product Designer",
              "detail": "Join a digital product firm or IT company earning between ₹6,00,000 and ₹12,00,000 per year while building end-to-end features.",
              "type": "experience",
              "duration": "2 years",
              "resource": "LinkedIn Jobs and AngelList Wellfound"
            },
            {
              "id": "ai-interaction-design-skill",
              "title": "Master AI Tooling and Conversational UI",
              "detail": "Learn how to craft user interfaces for AI products, automated workflows, and prompt-driven user experiences.",
              "type": "skill",
              "duration": "6 months",
              "resource": "NPTEL and SWAYAM Human-Computer Interaction courses"
            },
            {
              "id": "launch-own-product-or-agency",
              "title": "Found Your Own Design Studio or Tech Startup",
              "detail": "Use your combined coding and visual design skills to build your own digital app or boutique design consultancy.",
              "type": "project",
              "duration": "1 year",
              "resource": "Startup India Hub portal"
            }
          ]
        }
      ],
      "alternatives": [
        {
          "title": "Game Designer & UI Artist",
          "why": "It combines your love for gaming, visual art, and interactive storytelling with hands-on software tools.",
          "stream": "Arts/Humanities with Computer Science or MPC"
        },
        {
          "title": "Creative Technologist / Front-End Developer",
          "why": "It matches your curiosity for coding, maths, and AI while still keeping your creative design touch central.",
          "stream": "MPC or Arts with Mathematics and Computer Science"
        },
        {
          "title": "Motion Graphics & 3D Visual Artist",
          "why": "It lets you dive deep into drawing, video editing, and digital media to create dynamic visuals for tech brands.",
          "stream": "Arts/Humanities with Multimedia or Fine Arts"
        }
      ],
      "encouragement": "Your blend of artistic talent and tech curiosity is rare, so keep sketching your ideas and bringing them to life!"
    },
    "game-designer-developer": {
      "pathTitle": "Game Designer & Interactive Media Developer",
      "overview": "This roadmap turns your love for drawing, coding, and gaming into a high-demand tech-creative career. You will build playable games, learn core programming, and prepare to launch your own gaming studio or indie projects.",
      "phases": [
        {
          "id": "phase-this-month",
          "title": "This month",
          "timeframe": "Next 30 Days",
          "horizon": "short",
          "summary": "Explore game development hands-on by creating your very first playable 2D game prototype.",
          "milestones": [
            {
              "id": "milestone-learn-csharp-basics",
              "title": "Learn C# and Game Logic Fundamentals",
              "detail": "Understand variables, loops, and conditions used to script character movement in games.",
              "type": "skill",
              "duration": "2 weeks",
              "resource": "freeCodeCamp YouTube channel"
            },
            {
              "id": "milestone-build-first-game",
              "title": "Build a Playable 2D Platformer Game",
              "detail": "Create a one-level obstacle game in Unity or Godot using your own sketched sprites and basic movement code.",
              "type": "project",
              "duration": "2 weeks",
              "resource": "Unity Learn"
            },
            {
              "id": "milestone-choose-stream-mpc",
              "title": "Finalize Class 11 MPC Stream Enrollment",
              "detail": "Select Maths, Physics, Chemistry, and Computer Science to keep doors open for both engineering and design colleges.",
              "type": "qualification",
              "duration": "1 week",
              "resource": "School Admissions Office"
            }
          ]
        },
        {
          "id": "phase-class-11-12",
          "title": "Class 11-12",
          "timeframe": "2 Years",
          "horizon": "short",
          "summary": "Balance school maths and computer science with 3D art skills, game jams, and entrance exam preparation.",
          "milestones": [
            {
              "id": "milestone-class-12-mpc",
              "title": "Complete Class 12 with MPC & Computer Science",
              "detail": "Build a strong base in algebra, coordinate geometry, and physics mechanics which power game physics engines.",
              "type": "qualification",
              "duration": "2 years",
              "resource": "CBSE or State Board Curriculum"
            },
            {
              "id": "milestone-learn-3d-blender",
              "title": "Master Low-Poly 3D Modeling in Blender",
              "detail": "Turn your pencil sketches into 3D game props, textured items, and animated game characters.",
              "type": "skill",
              "duration": "3 months",
              "resource": "Blender Guru YouTube tutorials"
            },
            {
              "id": "milestone-game-jam-project",
              "title": "Publish Games in an Online Game Jam",
              "detail": "Team up or work solo to build and release short indie games within 48 to 72 hours.",
              "type": "project",
              "duration": "1 month",
              "resource": "itch.io Game Jams"
            },
            {
              "id": "milestone-crack-entrance-exams",
              "title": "Prepare for JEE Main & UCEED Entrance Exams",
              "detail": "Target Computer Science engineering or Bachelor of Design (B.Des) programs at top Indian institutes like IITs.",
              "type": "exam",
              "duration": "6 months",
              "resource": "Official UCEED and NTA JEE websites"
            }
          ]
        },
        {
          "id": "phase-after-class-12",
          "title": "After Class 12",
          "timeframe": "3 to 4 Years",
          "horizon": "long",
          "summary": "Earn an undergraduate degree in Game Technology, Computer Science, or Design while building a public portfolio.",
          "milestones": [
            {
              "id": "milestone-btech-or-bdes",
              "title": "Complete B.Tech in CSE or B.Des in Interactive Media",
              "detail": "Study core subjects like computer graphics, artificial intelligence, human-computer interaction, and game mechanics.",
              "type": "qualification",
              "duration": "4 years",
              "resource": "Engineering or Design College Portal"
            },
            {
              "id": "milestone-unity-associate-cert",
              "title": "Earn Unity Certified Programmer Certification",
              "detail": "Validate your game scripting, debugging, and engine optimization skills with an industry recognized credential.",
              "type": "certification",
              "duration": "3 months",
              "resource": "Coursera Unity Game Development Specialization"
            },
            {
              "id": "milestone-game-studio-internship",
              "title": "Intern at an Indian Game or Interactive Media Studio",
              "detail": "Work with professional developers on real gameplay systems, UI, or level designs for mobile and PC titles.",
              "type": "experience",
              "duration": "6 months",
              "resource": "Internshala"
            }
          ]
        },
        {
          "id": "phase-years-1-5",
          "title": "Years 1-5",
          "timeframe": "1 to 5 Years Post-Graduation",
          "horizon": "long",
          "summary": "Advance from a gameplay developer into a technical lead and lay the groundwork to launch your own indie game studio.",
          "milestones": [
            {
              "id": "milestone-junior-game-dev-role",
              "title": "Work as a Game Developer or Interactive Media Engineer",
              "detail": "Ship commercial titles, earn an entry salary of ₹4,50,000 to ₹8,00,000 per year, and learn the business of games.",
              "type": "experience",
              "duration": "2 years",
              "resource": "LinkedIn Jobs and Indian Game Developer Conference (IGDC)"
            },
            {
              "id": "milestone-ai-in-games",
              "title": "Implement AI-Driven Game Mechanics",
              "detail": "Integrate intelligent non-player characters and procedural content generation into games using modern AI tools.",
              "type": "skill",
              "duration": "6 months",
              "resource": "NPTEL AI and Graphics Courses"
            },
            {
              "id": "milestone-launch-indie-studio",
              "title": "Found an Independent Game Development Studio",
              "detail": "Turn your personal prototypes into a full commercial game release on Steam, mobile app stores, or gaming consoles.",
              "type": "project",
              "duration": "2 years",
              "resource": "Startup India Hub"
            }
          ]
        }
      ],
      "alternatives": [
        {
          "title": "UI/UX & Product Designer",
          "why": "It uses your natural talent for drawing, visual storytelling, and software design to craft digital apps people interact with every day.",
          "stream": "MPC or Arts with Design Aptitude (prep for UCEED or NID DAT)"
        },
        {
          "title": "3D Technical Artist & VFX Animator",
          "why": "It blends your video editing, sketching, and coding skills to create visual effects and 3D worlds for films, advertising, and interactive media.",
          "stream": "MPC or Any Stream with Multimedia Diploma"
        },
        {
          "title": "Creative Technologist / Front-End Developer",
          "why": "It lets you code creative digital tools, websites, and interactive AI showcases where art directly meets technology.",
          "stream": "MPC (Maths, Physics, Chemistry with Computer Science)"
        }
      ],
      "encouragement": "You already have the rare mix of art and code—start building your first world today!"
    },
    "creative-tech-entrepreneur": {
      "pathTitle": "Creative Tech and AI Venture Founder",
      "overview": "This plan turns your love for design, coding, and AI into real digital products and business ventures. You will combine practical design with applied math and commerce to build and launch your own tech startup.",
      "phases": [
        {
          "id": "phase-this-month",
          "title": "This month",
          "timeframe": "Next 30 days",
          "horizon": "short",
          "summary": "Confirm your stream choice and build your very first interactive digital prototype using free design and AI tools.",
          "milestones": [
            {
              "id": "confirm-stream-admission",
              "title": "Lock in Class 11 stream",
              "detail": "Enrol in Commerce with Applied Maths and Informatics Practices or Computer Science at your school.",
              "type": "qualification",
              "duration": "1 week",
              "resource": "CBSE official website and school admission desk"
            },
            {
              "id": "learn-figma-basics",
              "title": "Learn UI design on Figma",
              "detail": "Master the basics of frames, buttons, and app screen layouts to turn your hand sketches into clean digital wireframes.",
              "type": "skill",
              "duration": "2 weeks",
              "resource": "freeCodeCamp YouTube channel"
            },
            {
              "id": "build-first-ai-prototype",
              "title": "Build an AI tool landing page",
              "detail": "Design a 3-screen mobile app concept for an AI art generator and test it with five friends.",
              "type": "project",
              "duration": "10 days",
              "resource": "Figma community templates and YouTube"
            }
          ]
        },
        {
          "id": "phase-class-11-12",
          "title": "Class 11-12",
          "timeframe": "Next 2 years",
          "horizon": "short",
          "summary": "Build strong foundations in business finance, coding logic, and generative AI while keeping university exam doors open.",
          "milestones": [
            {
              "id": "complete-class-12-boards",
              "title": "Clear Class 12 board exams",
              "detail": "Score above 75 percent in Commerce with Applied Mathematics to stay eligible for top design, tech, and business colleges.",
              "type": "qualification",
              "duration": "2 years",
              "resource": "NCERT textbooks and Khan Academy"
            },
            {
              "id": "prompt-engineering-cert",
              "title": "Earn an AI prompting certification",
              "detail": "Learn how to feed structured instructions to large language models and automate simple tasks.",
              "type": "certification",
              "duration": "6 weeks",
              "resource": "Coursera or DeepLearning.AI free beginner courses"
            },
            {
              "id": "ship-web-prototype",
              "title": "Launch a no-code web app",
              "detail": "Build and publish a live portfolio website showcasing your UI designs and mini web tools.",
              "type": "project",
              "duration": "2 months",
              "resource": "freeCodeCamp web design curriculum"
            },
            {
              "id": "entrance-exams-prep",
              "title": "Prepare for CUET and UCEED",
              "detail": "Practice general aptitude, visual design, and math tests to qualify for top design and digital business degrees.",
              "type": "exam",
              "duration": "6 months",
              "resource": "NTA CUET and IIT Bombay UCEED official sample papers"
            }
          ]
        },
        {
          "id": "phase-after-class-12",
          "title": "After Class 12",
          "timeframe": "Months 25 to 36",
          "horizon": "long",
          "summary": "Step into higher education, pick up essential product management skills, and validate your first commercial idea.",
          "milestones": [
            {
              "id": "join-degree-program",
              "title": "Begin B.Des or BBA in Digital Business",
              "detail": "Start an undergraduate degree in Interaction Design or Digital Business through CUET or university entrance tests.",
              "type": "qualification",
              "duration": "Year 1 of degree",
              "resource": "Central and state university portals via CUET"
            },
            {
              "id": "product-management-skill",
              "title": "Master product prototyping and analytics",
              "detail": "Learn how to track app users, write product requirement docs, and test customer willingness to pay.",
              "type": "skill",
              "duration": "3 months",
              "resource": "SWAYAM and NPTEL online product courses"
            },
            {
              "id": "first-client-or-hackathon",
              "title": "Win a hackathon or freelance project",
              "detail": "Create brand kits and web prototypes for a local business to earn your first real income and user feedback.",
              "type": "experience",
              "duration": "4 months",
              "resource": "Devpost and Indian student startup hackathons"
            }
          ]
        },
        {
          "id": "phase-years-1-5",
          "title": "Years 1-5",
          "timeframe": "Years 2 to 5",
          "horizon": "long",
          "summary": "Incubate your venture, find co-founders, raise initial seed funding, and release scalable software.",
          "milestones": [
            {
              "id": "financial-modeling-pitching",
              "title": "Master startup unit economics",
              "detail": "Build three-year cash flow projections and investor decks to explain how your venture makes money.",
              "type": "skill",
              "duration": "6 months",
              "resource": "Startup India learning program"
            },
            {
              "id": "college-incubator-stint",
              "title": "Join a startup incubator cell",
              "detail": "Register your student venture with your college entrepreneurship cell to get free workspace, legal aid, and mentors.",
              "type": "experience",
              "duration": "1 year",
              "resource": "Startup India Hub and college E-Cells"
            },
            {
              "id": "launch-ai-venture",
              "title": "Incorporate and launch your venture",
              "detail": "Register a private limited company and roll out your AI-powered creative software to paying subscribers.",
              "type": "project",
              "duration": "1 to 2 years",
              "resource": "Ministry of Corporate Affairs portal and Startup India"
            }
          ]
        }
      ],
      "alternatives": [
        {
          "title": "UI and UX Product Designer",
          "why": "It lets you draw, design app interfaces, and solve human problems with design systems while earning between 6 to 15 lakh rupees per year.",
          "stream": "Arts or Commerce with Applied Maths"
        },
        {
          "title": "AI Product Manager",
          "why": "You direct what engineers and designers build using market research and AI tools without needing to be a hardcore programmer.",
          "stream": "Commerce with Applied Maths or MPC"
        },
        {
          "title": "Creative Technologist",
          "why": "You combine interactive design, game engines, and creative code to build digital art and interactive web experiences.",
          "stream": "MPC or Commerce with Informatics Practices"
        }
      ],
      "encouragement": "You have the rare blend of an artist eye and a builder mindset, so go turn your sketches into something the world uses."
    }
  },
  "opportunities": {
    "ui-ux-product-designer": {
      "intro": "Since you love blending code, art, and sketching ideas to build digital products people can use, here are 8 exciting opportunities across India to sharpen your UI/UX and product skills over the next year.",
      "items": [
        {
          "id": "atl-marathon-innovation-challenge",
          "title": "ATL Marathon Innovation Challenge",
          "type": "competition",
          "organizer": "Atal Innovation Mission, NITI Aayog",
          "description": "A flagship national innovation challenge where school students identify community problems and build working digital or physical prototypes, apps, and design solutions.",
          "eligibility": "School students from Class 6 to 12 across India (teams of up to 3).",
          "deadline": "2027-01-31",
          "deadlineText": "Approx. 31 Jan 2027",
          "link": "https://aim.gov.in/atl-marathon.php",
          "matchReason": "Directly matches your drive to sketch solutions, combine tech with design, and build real digital tools people can interact with.",
          "location": "Online"
        },
        {
          "id": "smart-india-hackathon-junior",
          "title": "Smart India Hackathon (Junior Edition)",
          "type": "hackathon",
          "organizer": "Ministry of Education Innovation Cell & AICTE",
          "description": "A nationwide hackathon where school teams design app interfaces, software, and tech prototypes to solve real civic and industry problems.",
          "eligibility": "Students in Classes 6 to 12 studying in recognized Indian schools.",
          "deadline": "",
          "deadlineText": "Usually opens around August to October; check the official site.",
          "link": "https://sih.gov.in",
          "matchReason": "Perfect for jump-starting a project to design wireframes, app UI, and code interactive digital products with a team.",
          "location": "Online / Selected nodal centers in India"
        },
        {
          "id": "hdfc-badhte-kadam-scholarship",
          "title": "HDFC Bank Parivartan's ECSS Programme",
          "type": "scholarship",
          "organizer": "HDFC Bank Parivartan",
          "description": "A merit-cum-need educational scholarship supporting high school students to cover tuition, books, and creative or tech learning resources.",
          "eligibility": "Indian students currently enrolled in Class 11 or 12 with at least 55% in Class 10 and annual family income under specified limits.",
          "deadline": "2027-09-30",
          "deadlineText": "Approx. 30 Sep 2027",
          "link": "https://www.buddy4study.com/page/hdfc-bank-parivartans-ecss-programme",
          "matchReason": "Helps fund your design tools, laptop setup, and entrance coaching for top design entrance exams like UCEED and NID.",
          "location": "Online"
        },
        {
          "id": "tcs-ion-high-school-internship",
          "title": "TCS iON Career Edge - Young Professional Program",
          "type": "internship",
          "organizer": "Tata Consultancy Services (TCS)",
          "description": "A self-paced virtual internship and project readiness programme teaching digital communication, presentation design, and fundamental IT product workflows.",
          "eligibility": "High school students and freshers aged 15 and above.",
          "deadline": "",
          "deadlineText": "Open throughout the year; check the official site.",
          "link": "https://learning.tcsionhub.in",
          "matchReason": "Gives you early exposure to corporate tech workflows, project management, and product presentation skills while you are in high school.",
          "location": "Online"
        },
        {
          "id": "design-village-summer-camp",
          "title": "The Design Village High School Summer Workshop",
          "type": "workshop",
          "organizer": "The Design Village (TDV)",
          "description": "An interactive hands-on workshop guiding young designers through design thinking, wireframing, digital sketching, and creative problem solving.",
          "eligibility": "Students in Classes 9 to 12 interested in design and digital creativity.",
          "deadline": "",
          "deadlineText": "Applications usually open in March or April; check the official site.",
          "link": "https://www.thedesignvillage.org",
          "matchReason": "Matches your preference to jump into projects and sketch out visual ideas while exploring user-centered design hands-on.",
          "location": "Noida / Online"
        },
        {
          "id": "bebras-india-computational-challenge",
          "title": "Bebras India Computational Thinking Challenge",
          "type": "olympiad",
          "organizer": "ACM India & CSpathshala",
          "description": "An international challenge that tests problem solving, logic, and computational thinking using fun, visual, puzzle-like scenarios without requiring syntax coding.",
          "eligibility": "Indian school students from Class 3 to 12 (Junior/Senior age groups).",
          "deadline": "2027-11-15",
          "deadlineText": "Approx. 15 Nov 2027",
          "link": "https://bebras.in",
          "matchReason": "Strengthens the core logic and user flow thinking needed to architect intuitive software navigation and user journeys.",
          "location": "Online"
        },
        {
          "id": "toycathon-junior",
          "title": "Toycathon (Junior Track)",
          "type": "competition",
          "organizer": "Ministry of Education Innovation Cell & MyGov",
          "description": "A national inter-disciplinary challenge to design engaging physical toys, video games, educational apps, and interactive digital interfaces.",
          "eligibility": "School students aged 10 to 17 enrolled in Indian schools.",
          "deadline": "",
          "deadlineText": "Announced cyclically on MyGov; check the official site.",
          "link": "https://toycathon.mic.gov.in",
          "matchReason": "Connects your passions for gaming, drawing, and UI design by challenging you to craft playful, interactive screen experiences.",
          "location": "Online"
        },
        {
          "id": "devfolio-community-hackathons",
          "title": "Devfolio Student & Community Hackathons",
          "type": "hackathon",
          "organizer": "Devfolio India",
          "description": "Open technology and design hackathons where beginners team up over a weekend to build AI tools, web apps, and design product prototypes.",
          "eligibility": "Open to all students, including high schoolers with basic coding, UI, or Figma skills.",
          "deadline": "",
          "deadlineText": "Rolling hackathons hosted year-round; check the official site.",
          "link": "https://devfolio.co/hackathons",
          "matchReason": "Ideal for a budding product designer who wants to pair up with coders, design product wireframes on Figma, and launch working software.",
          "location": "Online"
        }
      ]
    },
    "game-designer-developer": {
      "intro": "Since you love blending art, coding, and game mechanics to make interactive things people can play with, here are 8 great real-world opportunities to explore this year.",
      "items": [
        {
          "id": "gmtk-game-jam",
          "title": "GMTK Game Jam",
          "type": "hackathon",
          "organizer": "Game Maker's Toolkit (itch.io)",
          "description": "A massive 48-hour global game-making hackathon where you design and code a playable game from scratch around a surprise creative design prompt.",
          "eligibility": "Open to creators and students of all ages worldwide; beginners can work solo or in teams.",
          "deadline": "",
          "deadlineText": "Usually runs every year around July or August; check itch.io for announcements",
          "link": "https://itch.io/jams",
          "matchReason": "Perfect for your love of rapid hands-on prototyping, game mechanics, and visual art.",
          "location": "Online"
        },
        {
          "id": "iris-national-fair",
          "title": "IRIS National Fair",
          "type": "competition",
          "organizer": "Department of Science and Technology (DST) India",
          "description": "India's premier research and technology challenge where you can showcase original student-built software, AI tools, or interactive media projects.",
          "eligibility": "Indian school students aged 10 to 17 (Classes 5 to 12).",
          "deadline": "",
          "deadlineText": "Applications typically open between June and August; check the official site",
          "link": "https://www.irisnationalfair.org",
          "matchReason": "Lets you build a creative digital prototype and compete nationally at the intersection of technology and design.",
          "location": "Online / Hybrid"
        },
        {
          "id": "hdfc-parivartan-ecss",
          "title": "HDFC Bank Parivartan's ECSS Programme",
          "type": "scholarship",
          "organizer": "HDFC Bank",
          "description": "An annual merit-cum-means scholarship programme that helps Class 11 and 12 school students cover schooling and skill-building costs.",
          "eligibility": "Students studying in Classes 11–12 in recognized Indian schools with family income criteria.",
          "deadline": "",
          "deadlineText": "Applications usually open around July to September; check Buddy4Study or the official portal",
          "link": "https://www.hdfcbank.com",
          "matchReason": "Helps support your school fees and digital tools as you prepare for design and computing streams.",
          "location": "Online"
        },
        {
          "id": "iit-bombay-techfest-workshops",
          "title": "Techfest Interactive Workshops",
          "type": "workshop",
          "organizer": "IIT Bombay",
          "description": "Hands-on guided technical workshops hosted alongside Asia's largest student tech festival covering AI, Python game logic, and 3D design.",
          "eligibility": "Open to high school students and college undergraduates across India.",
          "deadline": "2026-12-20",
          "deadlineText": "Approx. 20 Dec 2026",
          "link": "https://techfest.org",
          "matchReason": "Matches your preference to jump directly into a project and learn technology by doing.",
          "location": "Mumbai / Online"
        },
        {
          "id": "aim-sip-internship",
          "title": "AIM Student Innovator Programme (SIP)",
          "type": "internship",
          "organizer": "Atal Innovation Mission, NITI Aayog",
          "description": "An incubation-style student internship programme where top school innovators get mentorship from tech companies to polish their interactive tech prototypes.",
          "eligibility": "School students in Classes 6 to 12 who submit qualifying prototypes through the ATL Marathon challenge.",
          "deadline": "",
          "deadlineText": "Project selection runs through ATL Marathon from November to January; check the official site",
          "link": "https://aim.gov.in",
          "matchReason": "Matches your ambition to build a real product and learn how to launch your own tech venture in five years.",
          "location": "Hybrid"
        },
        {
          "id": "ico-informatics-olympiad",
          "title": "Indian Computing Olympiad (ZCO / ZIO)",
          "type": "olympiad",
          "organizer": "Indian Association for Research in Computing Science (IARCS)",
          "description": "The national algorithmic computing and problem-solving competition that selects India's team for the International Olympiad in Informatics.",
          "eligibility": "School students enrolled up to Class 12 across any recognized board in India.",
          "deadline": "",
          "deadlineText": "Registrations open around September to October each year; check iarcs.org.in",
          "link": "https://www.iarcs.org.in/ico/",
          "matchReason": "Builds the sharp algorithmic thinking and maths intuition needed to code complex game engines and interactive logic.",
          "location": "Test centres across India"
        },
        {
          "id": "nid-creative-ignite",
          "title": "NID Design Aptitude Preparation Workshops",
          "type": "workshop",
          "organizer": "Design Educators & NID Design Community",
          "description": "Foundational creative sketching and storyboarding masterclasses designed to teach visual layout, human interaction, and design thinking for high schoolers.",
          "eligibility": "Students in Classes 10, 11, and 12 exploring creative design entrance exams.",
          "deadline": "",
          "deadlineText": "Conducted in batches throughout summer and winter; check official community notifications",
          "link": "https://www.nid.edu",
          "matchReason": "Builds on your standout skill in sketching and visual ideation for character and interface design.",
          "location": "Online"
        },
        {
          "id": "atl-marathon",
          "title": "Atal Tinkering Marathon",
          "type": "competition",
          "organizer": "Atal Innovation Mission, NITI Aayog",
          "description": "A national innovation challenge where teams of school students identify real-world problems and construct working technology solutions.",
          "eligibility": "Teams of students in Classes 6 to 12 from any recognized school in India.",
          "deadline": "",
          "deadlineText": "Usually closes around January; check the official ATL portal for exact cycle dates",
          "link": "https://aim.gov.in",
          "matchReason": "Directly feeds your desire to sketch out creative ideas and turn them into functional technology tools people can use.",
          "location": "Online"
        }
      ]
    },
    "creative-tech-entrepreneur": {
      "intro": "Since you love combining design, code, and building real products people can use, here are 8 exciting opportunities across hackathons, competitions, scholarships, and hands-on workshops to kickstart your tech founder journey.",
      "items": [
        {
          "id": "atal-tinkering-marathon",
          "title": "ATL Marathon (Atal Tinkering Innovation Challenge)",
          "type": "hackathon",
          "organizer": "Atal Innovation Mission, NITI Aayog",
          "description": "A nationwide innovation hackathon where school teams identify community problems, design creative prototypes using tech, and pitch functional solutions.",
          "eligibility": "Students in Classes 6 to 12 enrolled in recognized schools across India.",
          "deadline": "",
          "deadlineText": "Applications usually open between October and January; check the official site",
          "link": "https://aim.gov.in",
          "matchReason": "Directly matches your drive to jump into projects, sketch out ideas, and build tech that people can see and use.",
          "location": "Online"
        },
        {
          "id": "iris-national-fair",
          "title": "IRIS National Science Fair",
          "type": "competition",
          "organizer": "Department of Science and Technology (DST) & EXSE",
          "description": "A prestigious research and innovation competition where students showcase original tech, software, AI, or hardware projects to represent India globally at ISEF.",
          "eligibility": "Indian school students aged 10 to 17 (Classes 5 to 12).",
          "deadline": "",
          "deadlineText": "Submissions typically open in June and close around September; check the official site",
          "link": "https://www.irisnationalfair.org",
          "matchReason": "Perfect for your ambition of starting your own venture and creating breakthrough AI or creative technology.",
          "location": "Online"
        },
        {
          "id": "hdfc-parivartan-scholarship",
          "title": "HDFC Bank Parivartan's ECSS Programme",
          "type": "scholarship",
          "organizer": "HDFC Bank",
          "description": "A merit-cum-need scholarship providing financial aid of ₹15,000 to ₹18,000 for Class 11 and 12 school education expenses and digital tools.",
          "eligibility": "Students entering Class 11 or 12 with at least 55% marks and family income under ₹2.5 lakh per year.",
          "deadline": "2027-09-30",
          "deadlineText": "Approx. 30 Sep 2027",
          "link": "https://www.hdfcbank.com",
          "matchReason": "Ensures you get financial backing to fund books, computing courses, and supplies as you move into senior secondary school.",
          "location": "Online"
        },
        {
          "id": "tcs-young-innovator-workshops",
          "title": "TCS goIT Student Technology Program",
          "type": "workshop",
          "organizer": "Tata Consultancy Services (TCS)",
          "description": "An interactive digital design and prototyping workshop that teaches design thinking, user experience design, wireframing, and basic app innovation.",
          "eligibility": "School students in Classes 8 to 12 across India.",
          "deadline": "",
          "deadlineText": "Rolling cohorts through partner schools; check the official site",
          "link": "https://www.tcs.com",
          "matchReason": "Connects your talent for drawing and designing directly with technology problem-solving and app wireframing.",
          "location": "Online"
        },
        {
          "id": "open-source-internship-gsoc-prep",
          "title": "FOSS Youth Mentorship & Contributor Sprint",
          "type": "internship",
          "organizer": "FOSS United",
          "description": "A hands-on remote project programme where young developers and designers contribute UI/UX designs, code, or documentation to open-source software under experienced mentors.",
          "eligibility": "Open to all students with basic coding or design skills (no minimum degree required).",
          "deadline": "",
          "deadlineText": "Cohort calls run periodically throughout the year; check the official site",
          "link": "https://fossunited.org",
          "matchReason": "Gives you real product experience to learn by doing, letting you see your creative designs and code shipped to real users.",
          "location": "Online"
        },
        {
          "id": "indian-computing-olympiad",
          "title": "Zonal Informatics Olympiad (Indian Computing Olympiad)",
          "type": "olympiad",
          "organizer": "Indian Association for Research in Computing Science (IARCS)",
          "description": "The national algorithmic thinking contest testing logic, problem-solving, and maths concepts that leads to team selection for the International Olympiad in Informatics.",
          "eligibility": "School students enrolled in any class up to Class 12.",
          "deadline": "2027-11-15",
          "deadlineText": "Approx. 15 Nov 2027",
          "link": "https://www.iarcs.org.in/ico",
          "matchReason": "Challenges your interest in computer science and logical maths without requiring heavy rote memorisation.",
          "location": "Multiple Cities across India"
        },
        {
          "id": "inspire-awards-manak",
          "title": "INSPIRE Awards - MANAK",
          "type": "competition",
          "organizer": "Department of Science and Technology (DST) & National Innovation Foundation",
          "description": "A national initiative where students submit original tech or social gadget ideas; shortlisted entries receive ₹10,000 direct funding to build a working prototype.",
          "eligibility": "Students in Classes 6 to 12 (nominated via their school authority).",
          "deadline": "2027-09-15",
          "deadlineText": "Approx. 15 Sep 2027",
          "link": "https://www.inspireawards-dst.gov.in",
          "matchReason": "Matches your instinct to sketch practical options to problems and turn sketches into working models.",
          "location": "Online"
        },
        {
          "id": "smart-india-hackathon-junior",
          "title": "Smart India Hackathon (Junior Edition)",
          "type": "hackathon",
          "organizer": "Ministry of Education Innovation Cell & AICTE",
          "description": "India's premier school-level nationwide hackathon where student teams design and code software or hardware solutions for government and industry problem statements.",
          "eligibility": "School students from Classes 6 to 12 forming teams with their school teacher/mentor.",
          "deadline": "",
          "deadlineText": "Registrations typically open in July or August; check the official site",
          "link": "https://sih.gov.in",
          "matchReason": "Provides a real launchpad to pitch innovative AI and design solutions in front of top industry judges.",
          "location": "Online"
        }
      ]
    }
  },
  "weekly": {
    "focus": "Figma layout tools and building your first clean mobile screen",
    "skills": [
      {
        "title": "Frames and Auto Layout in Figma",
        "why": "Auto Layout lets buttons and cards resize neatly just like real apps.",
        "how": "Open figma.com, create a phone frame, make three buttons with text and icons, and turn on Auto Layout to set even padding.",
        "minutes": 60
      },
      {
        "title": "Digital Wireframing",
        "why": "Wireframing turns your quick paper sketches into clear digital app structures before adding colors.",
        "how": "Pick your favorite music app, draw 3 main screens in black, white, and grey using simple boxes and text labels.",
        "minutes": 60
      }
    ],
    "project": {
      "title": "AI Study Buddy Mobile Screen",
      "goal": "Design a clean, functional mobile home screen for an AI homework companion using Figma.",
      "steps": [
        "1. Sketch 2 layout ideas on paper showing a search bar, an AI prompt card, and recent questions.",
        "2. Set up an iPhone screen frame in Figma and add your chosen color palette of 2 primary colors.",
        "3. Build the header, user prompt input card, and navigation bar using Auto Layout components.",
        "4. Export the screen as a PNG and write a two-sentence note explaining what problem it solves for a student."
      ],
      "timeNeeded": "2.5 hours",
      "share": "Figma Community or the Behance Student Showcase"
    },
    "opportunity": {
      "title": "Unstop Student UI/UX Design Challenges",
      "why": "It lets school students practice solving real app briefs and build portfolio projects alongside other Indian creators.",
      "action": "Create a free student profile on unstop.com, search for open UI/UX design challenges, and bookmark one beginner-friendly contest.",
      "deadline": "Rolling entries every month (check specific challenge pages on unstop.com)"
    },
    "encouragement": "Ananya, your natural love for both art and technology makes product design an incredible superpower for you."
  }
};
