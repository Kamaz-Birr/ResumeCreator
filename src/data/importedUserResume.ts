import { DEFAULT_SECTIONS } from '../data/sampleResume';
import type { ResumeDocument } from '../types/resume';

export const USER_RESUME_ID = 'john_yohan_orewa_resume';
export const USER_RESUME_SEED_FLAG = 'folio_seed_applied_john_orewa_v1';

export function createUserImportedResume(nowIso = new Date().toISOString()): ResumeDocument {
  return {
    id: USER_RESUME_ID,
    title: 'John (Yohan) Orewa — Animator & Designer',
    updatedAt: nowIso,
    basics: {
      fullName: 'John (Yohan) Orewa',
      headline: '2D, 3D & Stop-Motion Animator',
      email: 'yohan.orewa@gmail.com',
      phone: '+2349079836471',
      location: '',
      website: 'https://drive.google.com/file/d/1pVBZoIuryL1RnQ4mGYqBmDc-fYU5ZNpz/view?usp=drive_link',
      linkedin: '',
      github: '',
      dateOfBirth: '19.09.1983',
    },
    summary:
      '2D, 3D and Stop-Motion animator, experienced in the age-old art of hand drawing sequences and puppet manipulation to create the illusion of movement in media. Creative and ready to use the learned skill to enhance any production for the Internet, for advertising, for the big screen or for television.',
    experience: [
      {
        id: 'jo_exp_1',
        company: 'Izesan!',
        role: 'Animator',
        location: '',
        startDate: '2023',
        endDate: 'Present',
        current: true,
        bullets: [
          'I currently belong to a team of animators working on the pilot for a TV Show.',
        ],
      },
      {
        id: 'jo_exp_2',
        company: 'The Marvellous Order of the Royal We',
        role: 'Lead Designer',
        location: '',
        startDate: '2013',
        endDate: 'Present',
        current: true,
        bullets: [
          'The Marvellous Order of the Royal We is a graphic design and animation company I established. We handle various art and animation projects.',
        ],
      },
      {
        id: 'jo_exp_3',
        company: 'Sandsclinic',
        role: 'Chief Technology Officer',
        location: '',
        startDate: '2021',
        endDate: '',
        current: false,
        bullets: [
          'I supervised the development and design of the web-app and graphics for Sandsclinic, a start-up e-medicine platform.',
        ],
      },
      {
        id: 'jo_exp_4',
        company: 'Park Vega',
        role: 'Executive Member',
        location: '',
        startDate: '2019',
        endDate: '2021',
        current: false,
        bullets: [
          'Part of the founding team that handled the conception, ideation and development of the first IAAPA-standard water park in West Africa.',
        ],
      },
      {
        id: 'jo_exp_5',
        company: 'Dacero Ltd',
        role: 'Lead Designer',
        location: '',
        startDate: '2011',
        endDate: '2012',
        current: false,
        bullets: [
          'Dacero Ltd is a brand management firm. I was in charge of brand design and graphic design.',
        ],
      },
      {
        id: 'jo_exp_6',
        company: 'CNE Studios',
        role: 'Flash Developer',
        location: '',
        startDate: '2009',
        endDate: '2010',
        current: false,
        bullets: [
          'CNE Studios is a web design company. I handled Adobe Flash based design, development and animation.',
        ],
      },
    ],
    education: [
      {
        id: 'jo_edu_1',
        institution: 'GameDev.tv',
        degree: 'Certificate of Completion',
        field: 'Math for Game Programming',
        location: '',
        startDate: '',
        endDate: '2023',
        details: '',
      },
      {
        id: 'jo_edu_2',
        institution: 'The London App Brewery',
        degree: 'Certificate of Completion',
        field: 'iOS Development',
        location: '',
        startDate: '',
        endDate: '2023',
        details: '',
      },
      {
        id: 'jo_edu_3',
        institution: 'BAU',
        degree: 'Masters',
        field: 'Stop-Motion Animation',
        location: 'Barcelona, Spain',
        startDate: '',
        endDate: '2018',
        details: '',
      },
      {
        id: 'jo_edu_4',
        institution: 'Barcelona Academy of Art',
        degree: 'Academic Drawing',
        field: '',
        location: 'Barcelona, Spain',
        startDate: '',
        endDate: '2016',
        details: '',
      },
      {
        id: 'jo_edu_5',
        institution: 'University of Benin',
        degree: 'MBBS',
        field: 'Medicine & Surgery',
        location: 'Benin City, Nigeria',
        startDate: '',
        endDate: '2008',
        details: '',
      },
    ],
    projects: [
      {
        id: 'jo_trn_1',
        name: 'Curso de Iniciación a La Animación 2D',
        subtitle: "L'Idem Creative Arts School, Barcelona",
        url: '',
        date: '',
        description:
          'Dominio básico del software Toon Boom Harmony / Conocimiento de los procesos clave de la animación 2D.',
        highlights: [],
      },
      {
        id: 'jo_trn_2',
        name: 'Bag and Shoemaking Summer Course',
        subtitle: 'LCI, Barcelona',
        url: '',
        date: '',
        description: '',
        highlights: [],
      },
    ],
    skills: [
      {
        id: 'jo_sk_1',
        category: '2D & Stop-Motion Animation',
        items: ['ToonBoom', 'Opentoonz', 'Adobe Flash', 'Sketchbook Pro', 'DragonFrame'],
      },
      {
        id: 'jo_sk_2',
        category: '3D & Design Software',
        items: [
          'Adobe Photoshop',
          'Adobe Illustrator',
          'Adobe InDesign',
          'Adobe After Effects',
          'Blender',
          'Krita',
          'Maya',
          'Houdini',
          'Quill',
          'Unreal Engine',
        ],
      },
      {
        id: 'jo_sk_3',
        category: 'Art & Storytelling',
        items: [
          'Academic Drawing',
          'Chiaroscuro',
          'Composition',
          'Typography',
          'Illustration',
          'Visual Storytelling',
          'Storyboarding',
          'Art Direction',
          'Script Writing',
          'Film Making',
        ],
      },
      {
        id: 'jo_sk_4',
        category: 'Programming',
        items: ['Java', 'Python', 'Swift', 'Processing', 'C', 'C++', 'JavaScript (WebGL & P5.js)'],
      },
      {
        id: 'jo_sk_5',
        category: 'Office Tools',
        items: [
          'Microsoft Word',
          'Excel',
          'PowerPoint',
          'Apple Pages',
          'Numbers',
          'Keynote',
        ],
      },
    ],
    sections: DEFAULT_SECTIONS.map((section) =>
      section.key === 'projects' ? { ...section, label: 'Other Training' } : { ...section }
    ),
    design: {
      template: 'modern',
      accent: 'navy',
      fontPairing: 'hybrid',
      paperSize: 'a4',
      density: 'compact',
    },
  };
}
