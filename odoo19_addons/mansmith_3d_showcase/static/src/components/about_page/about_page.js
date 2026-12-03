/** @odoo-module **/

import { Component, useState } from "@odoo/owl";
import { registry } from "@web/core/registry";
import { mansmithStore } from "../../services/mansmith_store_service";

const INSTITUTION_FACTS = [
    { label: "Established", value: "1990" },
    { label: "Headquarters", value: "Philippines · Serving Asia" },
    { label: "Faculty Model", value: "Facilitators-Practitioners" },
    { label: "Core Disciplines", value: "Marketing, Sales, Strategy & Innovation" },
];

const METHODOLOGY_DESIGN_ITEMS = [
    {
        index: "01",
        label: "Abstract-conceptual",
        shortTag: "Frameworks",
        detail: "Grounded frameworks, strategic models, and structured decision principles.",
    },
    {
        index: "02",
        label: "Visual",
        shortTag: "Case Mapping",
        detail: "Structured case visuals, diagrams, and practical market illustrations.",
    },
    {
        index: "03",
        label: "Auditory",
        shortTag: "Dialogue",
        detail: "Interactive facilitator-practitioner lectures and guided executive dialogue.",
    },
    {
        index: "04",
        label: "Learning-by-doing",
        shortTag: "Application",
        detail: "Hands-on workshops, simulations, and industry-ready action plans.",
    },
];

const PROGRAM_PATHWAYS = [
    {
        index: "01",
        label: "Courses Offered",
        desc: "Browse marketing, sales, strategy, and innovation programs.",
        sectionId: "courses",
    },
    {
        index: "02",
        label: "Training Group",
        desc: "Explore Mansmith specialized corporate training and advisory divisions.",
        sectionId: "training-group",
    },
    {
        index: "03",
        label: "Public Schedule",
        desc: "View upcoming live executive seminars and practice tracks.",
        sectionId: "practice-events",
    },
];

const VISION_MISSION_PILLARS = [
    {
        index: "01",
        text: "Inspiring Purpose",
    },
    {
        index: "02",
        text: "Empowering proficiencies",
    },
    {
        index: "03",
        text: "Transforming people into a highly valued human resource base for globally competitive, cutting edge organizations.",
    },
];

const CORE_VALUES = [
    {
        index: "01",
        title: "Leadership & Integrity",
        description:
            "A role model in the field of business education. Respected and trusted by clients to maintain confidentiality of information.",
    },
    {
        index: "02",
        title: "Excellence",
        description:
            "Always ahead of the curve. Consistently better than competition in teachings, service and output/results.",
    },
    {
        index: "03",
        title: "Agility",
        description:
            "Fast, flexible, constantly anticipating and adapting to changes in the marketplace.",
    },
    {
        index: "04",
        title: "Discovering",
        description:
            "Continually updating learnings; course offerings. Curious about changes in the marketplace and how they impact Mansmith and its clients.",
    },
    {
        index: "05",
        title: "Sharing",
        description:
            "A genuine love for sharing knowledge and desire to improve the lives of others.",
    },
];

export class AboutPage extends Component {
    static template = "mansmith_3d_showcase.AboutPage";
    static props = {};

    setup() {
        this.store = useState(mansmithStore);
        this.institutionFacts = INSTITUTION_FACTS;
        this.methodologyItems = METHODOLOGY_DESIGN_ITEMS;
        this.programPathways = PROGRAM_PATHWAYS;
        this.visionMissionPillars = VISION_MISSION_PILLARS;
        this.coreValues = CORE_VALUES;
        this.photoUrl = "/assets/aistudio/image_b23486b7.png";

        this.state = useState({
            learnMoreOpen: false,
            imageError: false,
        });
    }

    onImageError() {
        this.state.imageError = true;
    }

    onBackHome() {
        this.store.openPage("home", "top");
    }

    onToggleLearnMore() {
        this.state.learnMoreOpen = !this.state.learnMoreOpen;
    }

    onExploreSection(sectionId) {
        this.store.openPage("home", sectionId);
    }

    onContactDesk(topic) {
        this.store.jumpToInquiry(
            typeof topic === "string" && topic
                ? topic
                : "In-House Training & Consultancy Inquiry"
        );
    }
}

registry
    .category("public_components")
    .add("mansmith_3d_showcase.AboutPage", AboutPage);
