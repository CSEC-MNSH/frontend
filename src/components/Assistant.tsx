import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { VoxideClient, VoxideWidget } from "@voxide/react";
import { getAwarenessPosts } from "../api/awarenessApi";
import { requestAdvisor } from "../api/conversationApi";
import { useLanguage, type Language } from "../context/LanguageContext";
import { getSafelinkId, getSavedLanguage } from "../services/session";

// Select the Voxide public key based on the saved language.
const language = getSavedLanguage();

const publicKey =
  language === "am"
    ? import.meta.env.VITE_VOXIDE_PUBLIC_KEY_AM
    : language === "om"
      ? import.meta.env.VITE_VOXIDE_PUBLIC_KEY_OM
      : language === "en"
        ? import.meta.env.VITE_VOXIDE_PUBLIC_KEY_EN
        : import.meta.env.VITE_VOXIDE_PUBLIC_KEY_DEFAULT;

if (!publicKey) {
  console.error(
    `[Assistant] Voxide public key is not configured for language: ${language}.`,
  );
const languageToKey = {
  en: import.meta.env.VITE_VOXIDE_PUBLIC_KEY_EN,
  am: import.meta.env.VITE_VOXIDE_PUBLIC_KEY_AM,
  om: import.meta.env.VITE_VOXIDE_PUBLIC_KEY_OM,
} satisfies Record<Language, string | undefined>;

const initialLanguage = getSavedLanguage();
const publicKey =
  languageToKey[initialLanguage] ||
  import.meta.env.VITE_VOXIDE_PUBLIC_KEY_DEFAULT;

if (!publicKey) {
  console.error("Voxide publishable key is not configured.");
}

const ai = new VoxideClient({
  publicKey: publicKey ?? "",
  language: initialLanguage,
  ui: { hotkeyActivate: "alt+k" },
});

let navigateInApp: ((path: string) => void) | undefined;
let updateUiLanguage: ((language: Language) => void) | undefined;
let activePath = "/";
let activeLanguage = initialLanguage;

function navigateTo(path: string) {
  if (!navigateInApp) {
    throw new Error("SafeLink navigation is not ready yet.");
  }
  navigateInApp(path);
}

const routes = [
  { path: "/", description: "SafeLink home and help options" },
  { path: "/create", description: "Create a SafeLink support session" },
  { path: "/session-created", description: "Continue after creating a session" },
  { path: "/login", description: "Sign in to an existing SafeLink session" },
  { path: "/user/dashboard", description: "User support dashboard" },
  { path: "/user/profile", description: "User profile" },
  { path: "/user/dashboard/chat", description: "Chat with a support advisor" },
  { path: "/report/urgent", description: "Urgent help and emergency contacts" },
  { path: "/user/report", description: "Report gender-based violence" },
  { path: "/user/reports", description: "View my submitted reports" },
  { path: "/awareness", description: "Awareness and support information" },
  { path: "/advisor", description: "Advisor workspace" },
  { path: "/advisor/user-conversations", description: "Advisor user conversations" },
  { path: "/advisor/dashboard", description: "Advisor dashboard" },
  { path: "/advisor/profile", description: "Advisor profile" },
  { path: "/advisor/messages", description: "Advisor messages" },
  { path: "/advisor/awareness", description: "Advisor awareness information" },
  { path: "/advisor/login", description: "Advisor sign-in" },
  { path: "/advisor/verify-otp", description: "Advisor verification" },
];

ai
  .enableNavigation(
    {
      push: navigateTo,
    },
    dangerous: false,
    handler: async (args) => {
      const requestedAdvisorType = args.advisorType;

      if (
        typeof requestedAdvisorType !== "string" ||
        !advisorTypes.includes(requestedAdvisorType as AdvisorType)
      ) {
        throw new Error("Unsupported advisor type.");
      }

      const advisorType = requestedAdvisorType as AdvisorType;
      const sessionId = getSafelinkId();

      if (!sessionId) {
        navigateTo?.("/create");
        return {
          status: "session_required",
          message:
            "The user needs to create or continue a SafeLink session first.",
        };
      }

      const conversations = await getUserConversations(sessionId);

      const existingConversation = conversations.find(
        (conversation) => conversation.advisor_type === advisorType,
      );

      if (!existingConversation) {
        await requestAdvisor(advisorType);
      }

      localStorage.setItem("safelink_selected_advisor", advisorType);

      localStorage.setItem(
        `safelink_selected_advisor_${sessionId}`,
        advisorType,
      );

      navigateTo?.("/user/dashboard/chat");

      return {
        status: existingConversation ? "opened" : "started",
        advisorType,
      };
    },
  },

  goToAwareness: {
    description:
      "Open SafeLink's awareness and education section, where the user can read safety and support information.",
    params: {},
    dangerous: false,
    handler: (): { status: string } => {
      navigateTo?.("/awareness");
      return { status: "opened" };
    routes,
  )
  .enableMultilingual({
    mode: "manual",
    supported: ["en", "am", "om"],
  })
  .bindState(() => ({
    currentPage: activePath,
    language: activeLanguage,
    hasUserSession: Boolean(getSafelinkId()),
    advisorSignedIn: Boolean(localStorage.getItem("advisor_token")),
  }))
  .register({
    requestAdvisorSupport: {
      description:
        "Connect the user with a SafeLink medical, legal, psychological, or general support advisor. Ask for confirmation before submitting the request.",
      params: {
        advisorType: {
          type: "string",
          required: true,
          enum: ["medical", "legal", "psychological", "general"],
        },
      },
      dangerous: true,
      handler: async (args) => {
        const sessionId = getSafelinkId();
        const advisorType = args.advisorType;
        if (!sessionId) {
          return {
            status: "error",
            message: "Create or sign in to a SafeLink session before requesting support.",
          };
        }
        if (
          advisorType !== "medical" &&
          advisorType !== "legal" &&
          advisorType !== "psychological" &&
          advisorType !== "general"
        ) {
          return { status: "error", message: "Choose a valid advisor type." };
        }

        const conversation = await requestAdvisor(
          sessionId,
          advisorType,
        );
        navigateTo("/user/dashboard/chat");
        return {
          status: "success",
          message: "Your advisor conversation is ready.",
          advisorType: conversation.advisor_type,
        };
      },
    },
    searchAwarenessResources: {
      description:
        "Search SafeLink's published awareness and support resources by topic. Do not ask users to share personal details in the search.",
      params: {
        query: {
          type: "string",
          required: true,
          description: "A short topic to look for in awareness resources.",
        },
      },
      handler: async (args) => {
        if (typeof args.query !== "string" || !args.query.trim()) {
          return { status: "error", message: "Enter a topic to search for." };
        }

        const query = args.query.trim().toLocaleLowerCase();
        const posts = await getAwarenessPosts();
        const matches = posts
          .filter(
            (post) =>
              post.language === activeLanguage &&
              `${post.title}\n${post.content}`
                .toLocaleLowerCase()
                .includes(query),
          )
          .slice(0, 5)
          .map(({ title, content }) => ({
            title,
            excerpt: content.slice(0, 300),
          }));

        navigateTo("/awareness");
        return {
          status: "success",
          results: matches,
          message: matches.length
            ? "Here are relevant SafeLink resources."
            : "No matching resources were found in the selected language.",
        };
      },
    },
    setUiLanguage: {
      description:
        "Change SafeLink's interface and assistant language to English, Amharic, or Afaan Oromo.",
      params: {
        language: {
          type: "string",
          required: true,
          enum: ["en", "am", "om"],
        },
      },
      handler: async (args) => {
        const language = args.language;
        if (
          language !== "en" &&
          language !== "am" &&
          language !== "om"
        ) {
          return { status: "error", message: "Choose en, am, or om." };
        }

        if (!updateUiLanguage) {
          throw new Error("SafeLink language settings are not ready yet.");
        }
        updateUiLanguage(language);
        return { status: "success", language };
      },
    },
  });

  return {
    currentRoute: window.location.pathname,
    preferredLanguage: getSavedLanguage(),
    hasSession: Boolean(sessionId),
  };
});

export function Assistant() {
  const navigate = useNavigate();
export default function Assistant() {
  const location = useLocation();
  const navigate = useNavigate();
  const { language, setLanguage } = useLanguage();

  navigateInApp = navigate;
  updateUiLanguage = setLanguage;
  activePath = location.pathname;
  activeLanguage = language;

  useEffect(() => {
    ai.setActiveRoute(location.pathname);
    ai.setLanguage(language);
  }, [language, location.pathname]);

  return <VoxideWidget client={ai} />;
}
