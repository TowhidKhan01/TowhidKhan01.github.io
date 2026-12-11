/* Your portfolio content. Edit this file to change the website.
   Add a project: copy one { ... } block inside "projects", paste it after a comma, and change the text.
   Add a paper: do the same inside "research".
   Tip: open the site with ?edit at the end of the address to edit it with forms. */
window.PORTFOLIO_DATA = {
  "profile": {
    "name": "Towhid Khan",
    "role": "Cybersecurity · Artificial Intelligence · IT Systems",
    "status": "Open to work",
    "about": "Master of IT & Systems graduate from the University of Tasmania, majoring in Cybersecurity and Artificial Intelligence. I bring together security, AI research and hands-on IT: published IEEE research in natural language processing, full-stack projects with secure sign-in and role-based access, and day-to-day work keeping people, accounts and systems safe and running.",
    "location": "Hobart, Tasmania",
    "whatsapp": "61451848037",
    "linkedin": "https://www.linkedin.com/in/towhidkhan1/",
    "github": "https://github.com/TowhidKhan01",
    "email": "towhidkhan.au@gmail.com",
    "photo": "",
    "openTo": "Cybersecurity Analyst, AI / Machine Learning, IT Support, Junior Software Developer"
  },
  "facts": [
    {
      "k": "Now",
      "v": "Customer Service Officer, Aurora Energy"
    },
    {
      "k": "Based in",
      "v": "Hobart, Tasmania"
    },
    {
      "k": "Work rights",
      "v": "Full Australian work rights"
    },
    {
      "k": "Licence",
      "v": "Full driver's licence"
    },
    {
      "k": "Mobility",
      "v": "Open to relocation"
    }
  ],
  "stats": [
    {
      "v": "6.31/7",
      "l": "Master's GPA, Roll of Excellence"
    },
    {
      "v": "2",
      "l": "Degrees in IT and Computer Science"
    },
    {
      "v": "2",
      "l": "Published research papers"
    },
    {
      "v": "AZ-900",
      "l": "Microsoft Azure, in preparation"
    }
  ],
  "skills": [
    {
      "short": "Security",
      "group": "Cybersecurity",
      "items": "Wireshark packet analysis, Digital forensics, FTK Imager, FTK Registry Viewer, VMware virtual labs, Identity & access management, MFA & account security, Role-based access control, Privacy & data protection, Incident handling & escalation"
    },
    {
      "short": "AI & ML",
      "group": "Artificial intelligence & ML",
      "items": "Python, Machine learning, Deep learning (LSTM), Keras, Natural language processing, Text classification"
    },
    {
      "short": "Code",
      "group": "Development",
      "items": "JavaScript, Node.js, Express, PHP, Laravel, Python, HTML, CSS, SQL (MySQL, PostgreSQL, SQLite, SQL Server), Git & GitHub"
    },
    {
      "short": "Network",
      "group": "Networking",
      "items": "Cisco Packet Tracer, Wireshark, Network design & simulation, LAN & Wi-Fi troubleshooting, DNS, DHCP, Shared printers, Network drives"
    },
    {
      "short": "Microsoft",
      "group": "Microsoft & identity",
      "items": "Microsoft 365, Outlook, Teams, SharePoint, Active Directory, Microsoft Entra ID, Intune, SCCM"
    },
    {
      "short": "IT support",
      "group": "IT support & service desk",
      "items": "Windows 10/11, Device deployment, Hardware upgrades, Printers & POS equipment, Jira, Confluence, Incident management, Technical documentation"
    }
  ],
  "projects": [
    {
      "id": "p0",
      "title": "FleetDesk — Car Rental Management",
      "year": "2026 · Full-stack project",
      "summary": "Web app for a Hobart car hire business: fleet, rego and insurance expiry reminders by email, bookings that can never overlap, receipts with ABN and logo, weekly and monthly income reports, Google sign-in, password reset, admin and staff permissions, and task assignment.",
      "tags": "Node.js, Express, SQLite, JavaScript, OAuth, Security",
      "link": "https://towhidkhan01.github.io/fleetdesk/demo/",
      "repo": "https://github.com/TowhidKhan01/fleetdesk",
      "image": "images/fleetdesk.jpg"
    },
    {
      "id": "p5",
      "title": "Device Health Checker",
      "year": "2026 · Python IT support tool",
      "summary": "Command-line tool for service desk technicians: runs 12 checks on a Windows PC across storage, performance, security (Defender, firewall, updates, BitLocker), network and battery, gives a 0-100 health score with a Level 1 fix for each issue, and saves HTML and JSON reports for tickets. A fleet dashboard ranks many PCs by health. Read-only by default, with tests run in GitHub Actions.",
      "tags": "Python, Windows, IT Support, Security, CLI, GitHub Actions",
      "link": "",
      "repo": "https://github.com/TowhidKhan01/device-health-checker",
      "image": "images/device-health-checker.jpg"
    },
    {
      "id": "p1",
      "title": "AI Sentiment Classifier",
      "year": "UTAS · Master's",
      "summary": "Sentiment classification model trained on text data using an LSTM neural network, built with Python and Keras.",
      "tags": "Python, Machine Learning, AI",
      "link": "",
      "repo": "",
      "image": ""
    },
    {
      "id": "p2",
      "title": "Expense Management App",
      "year": "UTAS · Master's",
      "summary": "Database-backed web application for recording, categorising and tracking expenses.",
      "tags": "Laravel, PHP, MySQL",
      "link": "",
      "repo": "",
      "image": ""
    },
    {
      "id": "p3",
      "title": "Student Management System",
      "year": "BRAC University",
      "summary": "Web application with user authentication, payment-related features and PDF generation for student records.",
      "tags": "Laravel, PHP, MySQL",
      "link": "",
      "repo": "",
      "image": ""
    },
    {
      "id": "p4",
      "title": "ICT Business Analysis",
      "year": "UTAS · Master's",
      "summary": "ICT recommendations for a business built from stakeholder requirements, SWOT analysis, UML models and process maps.",
      "tags": "Business Analysis, UML",
      "link": "",
      "repo": "",
      "image": ""
    }
  ],
  "research": [
    {
      "id": "r1",
      "title": "SweetCoat-2D: Two-Dimensional Bangla Spelling Correction and Suggestion Using Levenshtein Edit Distance and String Matching Algorithm",
      "venue": "IJCNN 2023 · International Joint Conference on Neural Networks",
      "publisher": "IEEE",
      "year": "2023",
      "summary": "A spelling checker and suggestion system for Bangla that encodes words in a two-dimensional, English-coated form and ranks corrections with Levenshtein edit distance and string matching.",
      "tags": "NLP, AI, Algorithms",
      "link": "https://ieeexplore.ieee.org/document/10191392"
    },
    {
      "id": "r2",
      "title": "Multilingual Text Classification with an Efficient Preprocessing Technique",
      "venue": "ICCIT 2022 · International Conference on Computer and Information Technology",
      "publisher": "IEEE",
      "year": "2022",
      "summary": "Compared text-preprocessing methods and classification models on Bangla, English and cross-lingual (Bangla written in English letters) datasets to find combinations that classify multilingual text more accurately; mLSTM performed strongly.",
      "tags": "NLP, Machine Learning, Python",
      "link": "https://ieeexplore.ieee.org/document/10054834"
    }
  ],
  "experience": [
    {
      "id": "e1",
      "role": "Customer Service Officer",
      "org": "Aurora Energy Pty Ltd",
      "place": "Hobart, TAS",
      "dates": "2026 – Present",
      "points": "Troubleshoot Aurora Plus login, password, MFA and account access issues\nRecord and escalate technical incidents through Jira\nVerify customer identities through the Admin Portal in line with privacy requirements\nCoordinate work with Teams, Outlook, SharePoint and a Power Apps job tracker",
      "skills": "Application troubleshooting, User access, Jira, Microsoft 365",
      "logo": "images/aurora-energy.png"
    },
    {
      "id": "e2",
      "role": "Systems Support",
      "org": "Hobart Car Hire",
      "place": "Hobart, TAS",
      "dates": "2025 – 2026",
      "points": "Installed, configured and maintained desktops, laptops and peripherals\nInstalled Windows, performed upgrades and set up business applications\nCreated user accounts and permissions; configured shared printers and network drives\nUpgraded RAM, SSDs and hard drives; diagnosed boot and OS issues\nTroubleshot printers, scanners, POS equipment and LAN/Wi-Fi connectivity",
      "skills": "Desktop support, Windows administration, Hardware, Networking",
      "logo": ""
    },
    {
      "id": "e3",
      "role": "Shift Manager",
      "org": "McDonald's Howrah",
      "place": "Hobart, TAS",
      "dates": "2023 – 2026",
      "points": "Coordinated team members and daily operations in a fast-paced environment\nAllocated tasks and managed competing priorities during busy shifts",
      "skills": "Leadership, Prioritisation",
      "logo": "images/mcdonalds.png"
    },
    {
      "id": "e5",
      "logo": "images/woolworths.png",
      "role": "Assistant Nightfill Manager",
      "org": "Woolworths Supermarket",
      "place": "Bridgewater, TAS",
      "dates": "2023 – 2026",
      "points": "",
      "skills": ""
    },
    {
      "id": "e4",
      "role": "Trainee Software Engineer",
      "org": "Kandari Technologies Ltd",
      "place": "Dhaka, Bangladesh",
      "dates": "2022 – 2023",
      "points": "Developed web applications with Laravel, PHP, MySQL and Bootstrap\nTested and debugged features and implemented code improvements\nUsed Git and GitHub; assisted with deployment and maintenance",
      "skills": "PHP, Laravel, MySQL, Git",
      "logo": ""
    },
    {
      "id": "e6",
      "logo": "images/brac-university.png",
      "role": "Student Tutor & Mentor",
      "org": "BRAC University",
      "place": "Dhaka, Bangladesh",
      "dates": "2021 – 2023",
      "points": "",
      "skills": ""
    }
  ],
  "education": [
    {
      "id": "d1",
      "title": "Master of Information Technology and Systems (Cybersecurity & AI)",
      "org": "University of Tasmania",
      "dates": "2023 – 2025",
      "detail": "GPA 6.31 / 7.00 · Roll of Excellence\nSoftware engineering, cybersecurity, data management, AI, machine learning and SQL.",
      "logo": "images/utas.png",
      "photo": "images/graduation.jpg"
    },
    {
      "id": "d2",
      "title": "B.Sc. in Computer Science and Engineering",
      "org": "BRAC University, Dhaka",
      "dates": "2018 – 2023",
      "detail": "Computer networks, operating systems, data structures and algorithms, databases and software engineering.",
      "logo": "images/brac-university.png"
    }
  ],
  "credentials": [
    {
      "id": "c1",
      "title": "Engineers Australia",
      "detail": "Positive skills assessment, Engineering Technologist"
    },
    {
      "id": "c2",
      "title": "ACS Professional Year Program (QIBA)",
      "detail": "In progress"
    },
    {
      "id": "c3",
      "title": "Microsoft Azure Fundamentals (AZ-900)",
      "detail": "Preparing"
    },
    {
      "id": "c4",
      "title": "First Aid, CPR & fire safety",
      "detail": "Certified"
    }
  ],
  "resumes": [],
  "story": [
    {
      "id": "s1",
      "year": "2018",
      "place": "Dhaka, Bangladesh",
      "title": "Where it started",
      "scene": "study",
      "text": "Started a B.Sc. in Computer Science and Engineering at BRAC University, and later tutored and mentored other students."
    },
    {
      "id": "s2",
      "year": "2022",
      "place": "Dhaka, Bangladesh",
      "title": "My first job in tech",
      "scene": "code",
      "text": "Joined Kandari Technologies as a Trainee Software Engineer, building Laravel web apps and shipping fixes with Git."
    },
    {
      "id": "s3",
      "year": "2023",
      "place": "Dhaka → Hobart",
      "title": "The big move",
      "scene": "flight",
      "text": "Packed my bags for Tasmania to start a Master of IT & Systems at the University of Tasmania."
    },
    {
      "id": "s4",
      "year": "2023",
      "place": "Hobart & Bridgewater",
      "title": "Night shifts, leading teams",
      "scene": "shifts",
      "text": "Studied by day and led teams at night as Assistant Nightfill Manager at Woolworths and Shift Manager at McDonald's Howrah."
    },
    {
      "id": "s5",
      "year": "2025",
      "place": "Hobart",
      "title": "Back to hands-on IT",
      "scene": "car",
      "text": "Systems Support at Hobart Car Hire: setting up PCs, upgrading hardware, fixing networks, printers and user accounts."
    },
    {
      "id": "s6",
      "year": "2025",
      "place": "University of Tasmania",
      "title": "Graduated!",
      "scene": "campus",
      "text": "Finished my Master's with a 6.31/7 GPA and a place on the Roll of Excellence."
    },
    {
      "id": "s7",
      "year": "2026",
      "place": "Aurora Energy, Hobart",
      "title": "Helping Tasmanians every day",
      "scene": "energy",
      "text": "Customer Service Officer at Aurora Energy, solving app login, MFA and account access issues and escalating incidents in Jira."
    },
    {
      "id": "s8",
      "year": "Next",
      "place": "Your team?",
      "title": "The next chapter",
      "scene": "next",
      "text": "Open to IT Support, Business Analyst, Junior Software Developer and Web Designer roles. Let's talk."
    }
  ]
};
