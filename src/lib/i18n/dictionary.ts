import type { Locale } from '@/lib/payload/queries'

/* eslint-disable no-unused-vars */
export interface UiDictionary {
  nav: {
    about: string
    projects: string
    experience: string
    stack: string
    blog: string
    cv: string
    searchPlaceholder: string
    openCommandPalette: string
    openMenu: string
    primaryNavLabel: string
    switchLanguageLabel: string
  }
  hero: {
    availabilityOpen: string
    availabilityFreelance: string
    availabilityEmployed: string
    contactCta: string
    cvCta: string
    sendEmailLabel: string
    viewCvLabel: string
    visitProfileLabel: string
    defaultGreeting: string
    avatarAltPrefix: string
    floatingBadgeRole: string
  }
  about: {
    defaultTitle: string
    defaultSubtitle: string
    metricsHeading: string
    snapshotHeading: string
    snapshotFocusLabel: string
    snapshotLocationLabel: string
    snapshotStatusLabel: string
    snapshotStackLabel: string
    fallbackBio: string
  }
  projects: {
    defaultTitle: string
    defaultSubtitle: string
    spotlightLabel: string
    secondaryFeaturedLabel: string
    featuredBadge: string
    explore: string
    quickView: string
    demo: string
    demoLive: string
    code: string
    sourceCode: string
    privateProject: string
    architectureLabel: string
    stackLabel: string
    empty: string
    selectedCount: (count: number) => string
    openDemoLabel: string
    openCodeLabel: string
    viewDetailsLabel: string
  }
  experience: {
    defaultTitle: string
    defaultSubtitle: string
    present: string
    current: string
    parallelCurrent: string
    stagesCount: (count: number) => string
    visitCompanyLabel: string
  }
  stack: {
    defaultTitle: string
    defaultSubtitle: string
    all: string
    viewAll: (count: number) => string
    collapse: string
    pauseMarquee: string
    resumeMarquee: string
    levelLabel: string
    inProduction: string
    usedInProjects: (count: number) => string
    noDirectProjectMatch: string
    seeExperience: string
    selectPrompt: string
    techCount: (count: number) => string
    categories: Record<string, string>
    tiers: Record<'Core' | 'Avanzado' | 'Base', string>
    filterAriaLabel: string
  }
  blog: {
    defaultTitle: string
    defaultSubtitle: string
    viewAll: string
    readArticle: string
    readFullArticle: string
    minRead: string
    recent: string
    backHome: string
    backBlog: string
    pageTitle: string
    pageSubtitle: string
    comingSoonTitle: string
    comingSoonBody: string
    upcomingTopics: string[]
    categories: Record<string, string>
    notFoundTitle: string
    relatedProjects: string
  }
  contact: {
    defaultTitle: string
    defaultSubtitle: string
    emailCta: string
    copyEmail: string
    emailCopied: string
    copyError: string
    copiedAnnouncement: string
    shortcutHint: string
    channelsHeading: string
    locationLabel: string
    statusLabel: string
    openToOpportunities: string
    sendDirectLabel: string
    copyEmailAria: string
  }
  footer: {
    connect: string
    navAriaLabel: string
    rights: string
    sendEmailLabel: string
    visitProfileLabel: string
  }
  commandPalette: {
    title: string
    description: string
    placeholder: string
    empty: string
    navigationGroup: string
    actionsGroup: string
    socialGroup: string
    copyEmail: string
    toggleBlueprintOn: string
    toggleBlueprintOff: string
    blueprintOnToast: string
    blueprintOffToast: string
    blueprintDescOn: string
    blueprintDescOff: string
    themeToLight: string
    themeToDark: string
    switchLang: string
    printCv: string
    items: {
      home: string
      about: string
      projects: string
      experience: string
      stack: string
      blog: string
      contact: string
      cv: string
    }
  }
  curriculum: {
    backToPortfolio: string
    copyEmail: string
    emailCopied: string
    downloadPdf: string
    printPdf: string
    aboutTitle: string
    experienceTitle: string
    educationTitle: string
    projectsTitle: string
    skillsTitle: string
    present: string
    activeProject: string
    demo: string
    code: string
    viewProfile: string
    viewProject: string
    metadataTitle: string
    metadataDescription: string
  }
}
/* eslint-enable no-unused-vars */

const ES_DICTIONARY: UiDictionary = {
  nav: {
    about: 'Sobre mí',
    projects: 'Proyectos',
    experience: 'Experiencia',
    stack: 'Stack',
    blog: 'Blog',
    cv: 'CV',
    searchPlaceholder: 'Buscar...',
    openCommandPalette: 'Abrir consola de comandos',
    openMenu: 'Abrir menú de navegación',
    primaryNavLabel: 'Navegación principal',
    switchLanguageLabel: 'Cambiar idioma a Inglés',
  },
  hero: {
    availabilityOpen: 'Disponible para entrevistas y contratación',
    availabilityFreelance: 'Disponible para proyectos freelance',
    availabilityEmployed: 'Actualmente empleado',
    contactCta: 'Contactar',
    cvCta: 'Ver Curriculum',
    sendEmailLabel: 'Enviar correo electrónico a',
    viewCvLabel: 'Ver Curriculum Vitae completo',
    visitProfileLabel: 'Visitar perfil de',
    defaultGreeting: 'Hola, soy',
    avatarAltPrefix: 'Fotografía de perfil de',
    floatingBadgeRole: 'Fullstack · ES / EN',
  },
  about: {
    defaultTitle: 'Sobre Mí & Trayectoria',
    defaultSubtitle: 'Ingeniería web enfocada en rendimiento, accesibilidad y producto real.',
    metricsHeading: 'Cifras destacadas',
    snapshotHeading: 'Perfil técnico',
    snapshotFocusLabel: 'Especialidad',
    snapshotLocationLabel: 'Ubicación',
    snapshotStatusLabel: 'Estado',
    snapshotStackLabel: 'Stack principal',
    fallbackBio:
      'Desarrollador de software enfocado en crear soluciones escalables, accesibles y con una experiencia de usuario sólida, combinando rigor de ingeniería con atención al detalle.',
  },
  projects: {
    defaultTitle: 'Proyectos Destacados',
    defaultSubtitle:
      'Selección de aplicaciones web, herramientas y productos desarrollados con foco en rendimiento, escalabilidad y experiencia de usuario.',
    spotlightLabel: 'Proyecto principal',
    secondaryFeaturedLabel: 'Selección destacada',
    featuredBadge: 'Destacado',
    explore: 'Explorar',
    quickView: 'Ver ficha',
    demo: 'Demo',
    demoLive: 'Demo en vivo',
    code: 'Código',
    sourceCode: 'Código fuente',
    privateProject: 'Proyecto privado',
    architectureLabel: 'Arquitectura',
    stackLabel: 'Stack tecnológico',
    empty: 'No hay proyectos disponibles en este momento.',
    selectedCount: (n) => (n === 1 ? '1 proyecto seleccionado' : `${n} proyectos seleccionados`),
    openDemoLabel: 'Ver demo en vivo de',
    openCodeLabel: 'Ver código fuente de',
    viewDetailsLabel: 'Ver ficha detallada de',
  },
  experience: {
    defaultTitle: 'Experiencia Laboral',
    defaultSubtitle:
      'Impacto en desarrollo de software, arquitectura de interfaces escalables y consultoría tecnológica.',
    present: 'Presente',
    current: 'Actual',
    parallelCurrent: 'En paralelo · Actual',
    stagesCount: (n) => (n === 1 ? '1 etapa' : `${n} etapas`),
    visitCompanyLabel: 'Visitar sitio de',
  },
  stack: {
    defaultTitle: 'Stack & Herramientas',
    defaultSubtitle:
      'Tecnologías y herramientas que utilizo en producción para diseñar, construir y desplegar software confiable.',
    all: 'Todas',
    viewAll: (n) => `Ver todo el stack (${n})`,
    collapse: 'Compactar vista',
    pauseMarquee: 'Pausar cinta',
    resumeMarquee: 'Reanudar cinta',
    levelLabel: 'Nivel',
    inProduction: 'Producción',
    usedInProjects: (n) =>
      n === 1
        ? 'proyecto destacado del portafolio:'
        : 'proyectos destacados del portafolio:',
    noDirectProjectMatch:
      'Parte del stack activo en experiencia laboral, consultoría y entornos de producción.',
    seeExperience: 'Ver en experiencia',
    selectPrompt: 'Selecciona una tecnología para explorar sus conexiones con los proyectos.',
    techCount: (n) => (n === 1 ? '1 tecnología' : `${n} tecnologías`),
    categories: {
      Frontend: 'Frontend',
      Backend: 'Backend',
      'Cloud & DevOps': 'Cloud & DevOps',
      Herramientas: 'Herramientas',
      Móvil: 'Móvil',
    },
    tiers: {
      Core: 'Core',
      Avanzado: 'Avanzado',
      Base: 'Base',
    },
    filterAriaLabel: 'Filtrar tecnologías por categoría',
  },
  blog: {
    defaultTitle: 'Artículos y Notas Técnicas',
    defaultSubtitle:
      'Aprendizajes reales sobre ingeniería frontend, Next.js, Payload CMS y automatización con agentes de IA.',
    viewAll: 'Ver todos',
    readArticle: 'Leer artículo',
    readFullArticle: 'Leer artículo completo',
    minRead: 'min de lectura',
    recent: 'Reciente',
    backHome: 'Volver al inicio',
    backBlog: 'Volver al blog',
    pageTitle: 'Blog & Experiencias Técnicas',
    pageSubtitle:
      'Documentando retos de ingeniería, optimizaciones de rendimiento y arquitectura de aplicaciones web en producción.',
    comingSoonTitle: 'Próximamente nuevas publicaciones',
    comingSoonBody:
      'Estoy preparando artículos técnicos sobre Next.js 15, Payload CMS + MCP y flujos de ingeniería con agentes de IA.',
    upcomingTopics: ['Payload CMS + MCP', 'Next.js 15 & RSC', 'Motion a 60 fps'],
    categories: {
      frontend: 'Ingeniería Frontend',
      backend: 'Arquitectura & Backend',
      'ai-agents': 'IA & Agentes',
      devops: 'Cloud & DevOps',
      career: 'Carrera & Producto',
    },
    notFoundTitle: 'Artículo no encontrado | Justin Castro Perez',
    relatedProjects: 'Proyectos relacionados',
  },
  contact: {
    defaultTitle: '¿Tienes un proyecto en mente?',
    defaultSubtitle:
      'Disponible para nuevas oportunidades laborales, consultorías de ingeniería web y side projects de alto impacto.',
    emailCta: 'Escribirme por correo',
    copyEmail: 'Copiar correo',
    emailCopied: 'Correo copiado',
    copyError: 'No se pudo copiar el correo. Puedes seleccionarlo manualmente.',
    copiedAnnouncement: 'Correo copiado al portapapeles',
    shortcutHint: 'Acceso rápido:',
    channelsHeading: 'Disponibilidad & Canales',
    locationLabel: 'Base',
    statusLabel: 'Disponibilidad',
    openToOpportunities: 'Abierto a oportunidades y freelance',
    sendDirectLabel: 'Enviar correo directo a',
    copyEmailAria: 'Copiar correo electrónico',
  },
  footer: {
    connect: 'Conectar:',
    navAriaLabel: 'Enlaces del pie de página',
    rights: 'Todos los derechos reservados.',
    sendEmailLabel: 'Enviar correo electrónico',
    visitProfileLabel: 'Visitar perfil de',
  },
  commandPalette: {
    title: 'Consola de comandos',
    description: 'Navega por el portafolio, cambia de idioma o ejecuta acciones rápidas.',
    placeholder: 'Escribe un comando o busca...',
    empty: 'No se encontraron resultados',
    navigationGroup: 'Navegación',
    actionsGroup: 'Acciones rápidas',
    socialGroup: 'Perfiles sociales',
    copyEmail: 'Copiar correo electrónico',
    toggleBlueprintOn: 'Activar Modo Blueprint Arquitectónico',
    toggleBlueprintOff: 'Desactivar Modo Blueprint Arquitectónico',
    blueprintOnToast: 'Modo Blueprint activado',
    blueprintOffToast: 'Modo Blueprint desactivado',
    blueprintDescOn: 'Mostrando retícula técnica y etiquetas de bloques.',
    blueprintDescOff: 'Vista editorial estándar restaurada.',
    themeToLight: 'Cambiar a tema claro',
    themeToDark: 'Cambiar a tema oscuro',
    switchLang: 'Switch language to English',
    printCv: 'Imprimir / Guardar Curriculum (PDF)',
    items: {
      home: 'Inicio',
      about: 'Sobre mí',
      projects: 'Proyectos',
      experience: 'Experiencia',
      stack: 'Stack',
      blog: 'Blog',
      contact: 'Contacto',
      cv: 'Curriculum (CV)',
    },
  },
  curriculum: {
    backToPortfolio: 'Volver al portafolio',
    copyEmail: 'Copiar correo',
    emailCopied: 'Correo copiado',
    downloadPdf: 'Descargar PDF',
    printPdf: 'Imprimir / Guardar PDF',
    aboutTitle: 'Perfil',
    experienceTitle: 'Experiencia',
    educationTitle: 'Educación',
    projectsTitle: 'Proyectos seleccionados',
    skillsTitle: 'Habilidades técnicas',
    present: 'Actual',
    activeProject: 'Proyecto activo',
    demo: 'Demo',
    code: 'Código',
    viewProfile: 'Visitar perfil de',
    viewProject: 'Ver proyecto',
    metadataTitle: 'Curriculum Vitae',
    metadataDescription:
      'Hoja de vida y trayectoria profesional de Justin Castro Perez. Experiencia laboral, formación académica, proyectos y habilidades técnicas.',
  },
}

const EN_DICTIONARY: UiDictionary = {
  nav: {
    about: 'About',
    projects: 'Projects',
    experience: 'Experience',
    stack: 'Stack',
    blog: 'Blog',
    cv: 'CV',
    searchPlaceholder: 'Search...',
    openCommandPalette: 'Open command palette',
    openMenu: 'Open navigation menu',
    primaryNavLabel: 'Primary navigation',
    switchLanguageLabel: 'Switch language to Spanish',
  },
  hero: {
    availabilityOpen: 'Open to full-time roles & interviews',
    availabilityFreelance: 'Available for freelance projects',
    availabilityEmployed: 'Currently employed',
    contactCta: 'Contact',
    cvCta: 'View Resume',
    sendEmailLabel: 'Send email to',
    viewCvLabel: 'View full resume',
    visitProfileLabel: 'Visit profile on',
    defaultGreeting: "Hi, I'm",
    avatarAltPrefix: 'Portrait of',
    floatingBadgeRole: 'Fullstack · ES / EN',
  },
  about: {
    defaultTitle: 'About & Trajectory',
    defaultSubtitle: 'Web engineering focused on performance, accessibility, and real product delivery.',
    metricsHeading: 'Key highlights',
    snapshotHeading: 'Engineering snapshot',
    snapshotFocusLabel: 'Focus',
    snapshotLocationLabel: 'Location',
    snapshotStatusLabel: 'Status',
    snapshotStackLabel: 'Core stack',
    fallbackBio:
      'Software developer focused on building scalable, accessible products with crisp user experiences, blending engineering rigor with attention to detail.',
  },
  projects: {
    defaultTitle: 'Featured Projects',
    defaultSubtitle:
      'Selected web applications, developer tools, and products crafted with focus on performance, scalability, and user experience.',
    spotlightLabel: 'Featured project',
    secondaryFeaturedLabel: 'Selected build',
    featuredBadge: 'Featured',
    explore: 'Explore',
    quickView: 'Quick view',
    demo: 'Demo',
    demoLive: 'Live demo',
    code: 'Code',
    sourceCode: 'Source code',
    privateProject: 'Private project',
    architectureLabel: 'Architecture',
    stackLabel: 'Tech stack',
    empty: 'No projects available right now.',
    selectedCount: (n) => (n === 1 ? '1 selected project' : `${n} selected projects`),
    openDemoLabel: 'Open live demo for',
    openCodeLabel: 'View source code for',
    viewDetailsLabel: 'Inspect details for',
  },
  experience: {
    defaultTitle: 'Work Experience',
    defaultSubtitle:
      'Impact across software engineering, scalable interface architecture, and technical consulting.',
    present: 'Present',
    current: 'Current',
    parallelCurrent: 'Parallel · Current',
    stagesCount: (n) => (n === 1 ? '1 role' : `${n} roles`),
    visitCompanyLabel: 'Visit website for',
  },
  stack: {
    defaultTitle: 'Stack & Tools',
    defaultSubtitle:
      'Technologies and tooling I actively use in production to design, build, and ship reliable software.',
    all: 'All',
    viewAll: (n) => `View full stack (${n})`,
    collapse: 'Collapse view',
    pauseMarquee: 'Pause ticker',
    resumeMarquee: 'Resume ticker',
    levelLabel: 'Level',
    inProduction: 'Production',
    usedInProjects: (n) =>
      n === 1 ? 'featured portfolio project:' : 'featured portfolio projects:',
    noDirectProjectMatch:
      'Part of the active stack used across work experience, consulting, and production systems.',
    seeExperience: 'View in experience',
    selectPrompt: 'Select any technology to inspect where it is used across projects.',
    techCount: (n) => (n === 1 ? '1 technology' : `${n} technologies`),
    categories: {
      Frontend: 'Frontend',
      Backend: 'Backend',
      'Cloud & DevOps': 'Cloud & DevOps',
      Herramientas: 'Tools',
      Móvil: 'Mobile',
    },
    tiers: {
      Core: 'Core',
      Avanzado: 'Advanced',
      Base: 'Working',
    },
    filterAriaLabel: 'Filter technologies by category',
  },
  blog: {
    defaultTitle: 'Articles & Technical Notes',
    defaultSubtitle:
      'Lessons learned across frontend engineering, Next.js, Payload CMS, and AI-assisted workflows.',
    viewAll: 'View all',
    readArticle: 'Read article',
    readFullArticle: 'Read full article',
    minRead: 'min read',
    recent: 'Recent',
    backHome: 'Back home',
    backBlog: 'Back to blog',
    pageTitle: 'Blog & Technical Notes',
    pageSubtitle:
      'Documenting engineering challenges, performance optimizations, and production web architectures.',
    comingSoonTitle: 'New articles coming soon',
    comingSoonBody:
      'Currently writing technical deep-dives on Next.js 15, Payload CMS + MCP, and AI agent engineering workflows.',
    upcomingTopics: ['Payload CMS + MCP', 'Next.js 15 & RSC', '60 fps Motion'],
    categories: {
      frontend: 'Frontend Engineering',
      backend: 'Architecture & Backend',
      'ai-agents': 'AI & Agents',
      devops: 'Cloud & DevOps',
      career: 'Career & Product',
    },
    notFoundTitle: 'Article not found | Justin Castro Perez',
    relatedProjects: 'Related projects',
  },
  contact: {
    defaultTitle: 'Have a project in mind?',
    defaultSubtitle:
      'Open to new engineering roles, frontend/fullstack consulting, and high-impact side projects.',
    emailCta: 'Email me',
    copyEmail: 'Copy email',
    emailCopied: 'Email copied',
    copyError: 'Could not copy email. Please select it manually.',
    copiedAnnouncement: 'Email copied to clipboard',
    shortcutHint: 'Quick access:',
    channelsHeading: 'Availability & Channels',
    locationLabel: 'Based in',
    statusLabel: 'Availability',
    openToOpportunities: 'Open to full-time & freelance',
    sendDirectLabel: 'Send direct email to',
    copyEmailAria: 'Copy email address',
  },
  footer: {
    connect: 'Connect:',
    navAriaLabel: 'Footer links',
    rights: 'All rights reserved.',
    sendEmailLabel: 'Send email',
    visitProfileLabel: 'Visit profile on',
  },
  commandPalette: {
    title: 'Command palette',
    description: 'Jump across sections, switch language, or trigger quick actions.',
    placeholder: 'Type a command or search...',
    empty: 'No results found',
    navigationGroup: 'Navigation',
    actionsGroup: 'Quick actions',
    socialGroup: 'Social profiles',
    copyEmail: 'Copy email address',
    toggleBlueprintOn: 'Enable Architectural Blueprint Mode',
    toggleBlueprintOff: 'Disable Architectural Blueprint Mode',
    blueprintOnToast: 'Blueprint Mode enabled',
    blueprintOffToast: 'Blueprint Mode disabled',
    blueprintDescOn: 'Showing technical grid and block labels.',
    blueprintDescOff: 'Standard editorial view restored.',
    themeToLight: 'Switch to light theme',
    themeToDark: 'Switch to dark theme',
    switchLang: 'Cambiar idioma a Español',
    printCv: 'Print / Save Resume (PDF)',
    items: {
      home: 'Home',
      about: 'About',
      projects: 'Projects',
      experience: 'Experience',
      stack: 'Stack',
      blog: 'Blog',
      contact: 'Contact',
      cv: 'Resume (CV)',
    },
  },
  curriculum: {
    backToPortfolio: 'Back to portfolio',
    copyEmail: 'Copy email',
    emailCopied: 'Email copied',
    downloadPdf: 'Download PDF',
    printPdf: 'Print / Save PDF',
    aboutTitle: 'Summary',
    experienceTitle: 'Experience',
    educationTitle: 'Education',
    projectsTitle: 'Selected projects',
    skillsTitle: 'Technical skills',
    present: 'Present',
    activeProject: 'Active project',
    demo: 'Demo',
    code: 'Code',
    viewProfile: 'Visit profile on',
    viewProject: 'View project',
    metadataTitle: 'Resume / CV',
    metadataDescription:
      'Curriculum Vitae and engineering trajectory of Justin Castro Perez. Experience, education, selected projects, and technical stack.',
  },
}

export function getDictionary(locale: Locale = 'es'): UiDictionary {
  return locale === 'en' ? EN_DICTIONARY : ES_DICTIONARY
}
