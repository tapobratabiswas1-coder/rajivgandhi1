/* ==========================================================================
   RGYCSM – central configuration
   Edit this file to update contact details, teachers, courses, gallery and
   social links. No other file needs to change for routine updates.
   ========================================================================== */
window.SITE_CONFIG = {

    /* ---------- Contact ---------- */
    contact: {
        phones: ["9933342026", "9647395956"],   // 10-digit numbers, no country code
        email: "todirector@rgycsmco.in",
        whatsapp: "919933342026"                // country code + number, no "+"
    },

    /* ---------- Hero photo (optional) ----------
       Leave "" to keep the built-in illustration.
       Example: "assets/images/hero.webp" (portrait ~ 880x1100)               */
    hero: {
        image: "",
        imageAlt: ""
    },

    /* ---------- Social links ----------
       Paste full URLs (https://...). Empty = icon hidden everywhere.           */
    social: {
        instagram: "",
        facebook: "",
        x: "",
        linkedin: ""
    },

    /* ---------- Teachers ----------
       photo: path like "assets/images/tanmoy-mondal.webp" (portrait 4:5, ~800x1000)
       photoSide: "left" or "right" (desktop only; photo is always first on mobile)
       placeholder: true shows a "Profile coming soon" tag – remove it once you
       have filled in the real details.                                         */
    teachers: [
        {
            name: "Tanmoy Mondal",
            initials: "TM",
            role: "Main Teacher",
            designation: "Main Teacher, RGYCSM",
            photo: "",
            photoAlt: "Tanmoy Mondal, main teacher at RGYCSM",
            photoSide: "left",
            placeholder: false,
            bio: [
                "Tanmoy Mondal is the main teacher at Rajeev Gandhi Youth Computer Saksharta Mission. He has approximately 6–7 years of teaching experience and has taught more than 1,000 students during that time.",
                "His classes centre on practical computer education, helping students understand the fundamentals, practise on the computer and build skills they can use in their studies, work and daily life.",
                "He leads a teaching team of three, working alongside two female teachers. Students and parents are welcome to speak with him about courses and learning goals using the contact details on this page."
                // Add confirmed qualifications / specialisations here as a new paragraph.
            ],
            facts: [
                ["Role", "Main Teacher"],
                ["Teaching experience", "Approx. 6–7 years"],
                ["Students taught", "1,000+"]
            ]
        },
        {
            name: "Teacher Name",
            initials: "",
            role: "Teacher",
            designation: "Designation to be added",
            photo: "",
            photoAlt: "Photograph of our teacher",
            photoSide: "right",
            placeholder: true,
            bio: [
                "A full profile for this member of our teaching team will be added here soon.",
                "To meet our teachers and see how classes are run, visit one of our centres or send an admission enquiry."
            ],
            facts: []
        },
        {
            name: "Teacher Name",
            initials: "",
            role: "Teacher",
            designation: "Designation to be added",
            photo: "",
            photoAlt: "Photograph of our teacher",
            photoSide: "left",
            placeholder: true,
            bio: [
                "A full profile for this member of our teaching team will be added here soon.",
                "To meet our teachers and see how classes are run, visit one of our centres or send an admission enquiry."
            ],
            facts: []
        }
    ],

    /* ---------- Courses & programmes ----------
       Add real courses to a category's `courses` array. Any field you leave out
       shows "Ask at the centre". Example:
         { name: "Course name", duration: "3 months", fee: "₹ ...", eligibility: "...", note: "optional" }
       While `courses` is empty, an enquiry message is shown instead.            */
    programsEmptyNote: "Course names, duration, fees and eligibility for this category are shared directly by our team. Send an enquiry or call us and we will tell you what is currently available.",
    programs: [
        {
            id: "computer-education",
            title: "Computer Education",
            icon: "monitor",
            summary: "Foundational learning that builds confidence with computers and everyday digital tools.",
            courses: []
        },
        {
            id: "skill-development",
            title: "Skill Development",
            icon: "layers",
            summary: "Practice-led sessions designed to turn knowledge into skills you can use.",
            courses: []
        },
        {
            id: "certificate-courses",
            title: "Certificate Courses",
            icon: "award",
            summary: "Certificate-oriented programmes. Which certificates are offered, and by which body, is confirmed at the time of enquiry.",
            courses: []
        },
        {
            id: "career-oriented",
            title: "Career-oriented Learning",
            icon: "briefcase",
            summary: "Learning paths for students who want to use computer skills in work or further study.",
            courses: []
        }
    ],

    /* ---------- Gallery ----------
       category: classroom | students | teachers | activities | events
       src: "assets/images/gallery-01.webp"  (leave "" for a placeholder tile)
       full: optional larger image used in the preview
       width/height: real pixel size of `src` (prevents layout shift)            */
    gallery: {
        intro: "Photographs from our classrooms and events will appear here. We only publish genuine photographs of our own centres.",
        categories: [
            { id: "classroom", label: "Classroom" },
            { id: "students", label: "Students" },
            { id: "teachers", label: "Teachers" },
            { id: "activities", label: "Activities" },
            { id: "events", label: "Events" }
        ],
        items: [
            { category: "classroom", title: "Classroom", src: "", full: "", alt: "", width: 800, height: 600 },
            { category: "students", title: "Students", src: "", full: "", alt: "", width: 800, height: 600 },
            { category: "teachers", title: "Teachers", src: "", full: "", alt: "", width: 800, height: 600 },
            { category: "activities", title: "Educational activity", src: "", full: "", alt: "", width: 800, height: 600 },
            { category: "events", title: "Institute event", src: "", full: "", alt: "", width: 800, height: 600 },
            { category: "classroom", title: "Computer practice", src: "", full: "", alt: "", width: 800, height: 600 },
            { category: "students", title: "Learning together", src: "", full: "", alt: "", width: 800, height: 600 }
        ]
    }
};
