export interface ArchiveProject {
  id: string;
  title: string;
  subtitle: string;
  tags: string[];
  thumb: string;
  thumbAlt: string;
  thumbContain?: boolean;
  thumbLight?: boolean;
  summary: string;
  details: string[];
  images: { src: string; alt: string; caption: string; contain?: boolean }[];
  externalLink?: { label: string; href: string };
}

export const ARCHIVE_PROJECTS: ArchiveProject[] = [
  {
    id: 'lego-mount',
    title: 'Open-Source LEGO AMG Petronas Mount',
    subtitle: 'Topology optimization for affordable 3D-printed display hardware',
    tags: ['Topology Optimization', 'SolidWorks', 'FEA', 'FDM / SLA'],
    thumb: './media/archive/lego/lego_05.webp',
    thumbAlt: 'Topology-optimized wall mount holding a LEGO Mercedes-AMG F1 car',
    thumbContain: true,
    summary:
      'Commercial wall mounts for large LEGO F1 cars run $150+. I designed an open-source bracket using topology optimization and physical load testing to drop print time to just over two hours and cut cost by 98% in ABS.',
    details: [
      'Ran a topology optimization study to strip unnecessary mass while preserving bending stiffness across the chassis cradle.',
      'Post-processed the resulting STL in SolidWorks with DFM adjustments for overhang-free FDM and SLA printing.',
      'Validated stress hotspots in FEA and confirmed real-world load behavior physically to account for print anisotropy.',
      'Shared print files openly on Bambu Lab MakerWorld and GrabCAD for the community.',
    ],
    images: [
      {
        src: './media/archive/lego/lego_05.webp',
        alt: 'Mounted LEGO F1 car on wall',
        caption: 'Final 3D-printed bracket supporting the full-scale model.',
        contain: true,
      },
      {
        src: './media/archive/lego/lego_03.webp',
        alt: 'SolidWorks mount CAD render',
        caption: 'Post-processed SolidWorks bracket ready for FDM / SLA printing.',
        contain: true,
      },
      {
        src: './media/archive/lego/lego_02.webp',
        alt: 'LEGO mount FEA stress distribution',
        caption: 'Structural FEA check verifying load paths and mounting holes.',
        contain: true,
      },
    ],
  },
  {
    id: 'ramulus',
    title: 'Topology-Optimized Ramulus',
    subtitle: 'Heat-resistant organic branch for a gecko terrarium',
    tags: ['Topology Optimization', 'ASA Printing', 'Prototyping'],
    thumb: './media/archive/ramulus/ramulus_08.webp',
    thumbAlt: 'White FDM-printed topology-optimized ASA branch held in hand',
    summary:
      'Designed a lightweight, organic branchlet ("ramulus") for a friend\'s gecko enclosure using topology optimization for its natural load-path geometry, then printed it in UV-stable, non-toxic ASA to tolerate heat lamps.',
    details: [
      'Drew inspiration from natural tree-branch load paths and generated an organic silhouette with topology optimization.',
      'Selected ASA filament for UV stability, heat resistance under enclosure lamps, and animal-safe surface finish.',
      'Iterated mounting points and wall thickness to fit directly inside the glass terrarium.',
    ],
    images: [
      {
        src: './media/archive/ramulus/ramulus_08.webp',
        alt: 'Finished 3D-printed ASA branch held in hand',
        caption: 'Finished white ASA prototype printed for heat-lamp durability.',
      },
      {
        src: './media/archive/ramulus/ramulus_05.webp',
        alt: 'Generative topology-optimized reference structure',
        caption: 'Generative load-path study inspiring the branch truss.',
        contain: true,
      },
      {
        src: './media/archive/ramulus/ramulus-mesh.png',
        alt: 'Horizontal topology-optimized branchlet CAD mesh',
        caption: 'Topology-optimized mesh silhouette before FDM post-processing.',
        contain: true,
      },
    ],
  },
  {
    id: 'machined-2-stroke',
    title: 'Machined 2-Stroke Model',
    subtitle: '3-axis CNC crankcase redesign inspired by Camden Bowen',
    tags: ['Mechanical Design', 'Powertrain', 'CNC'],
    thumb: './media/archive/twostroke/twostroke-cutaway.png',
    thumbAlt: 'CAD cutaway of redesigned machined 2-stroke engine',
    thumbContain: true,
    thumbLight: true,
    summary:
      'Inspired by Camden Bowen\'s hardware-store 2-stroke build, I redesigned the crankcase for 3-axis CNC milling and refined the crankshaft, piston, and cylinder head to tighten tolerances and sealing.',
    details: [
      'Redesigned the crankcase split and tool access paths for 3-axis CNC setups.',
      'Refined piston, crankshaft, and head interfaces to improve concentricity and compression sealing.',
      'Produced cutaway CAD documentation to evaluate internal clearances and assembly sequence.',
    ],
    images: [
      {
        src: './media/archive/twostroke/twostroke-cutaway.png',
        alt: '2-stroke engine CAD cutaway',
        caption: 'Redesigned crankcase and internal assembly cutaway.',
        contain: true,
      },
      {
        src: './media/archive/twostroke/twostroke-exploded.png',
        alt: 'Exploded 2-stroke engine assembly',
        caption: 'Exploded view of piston, crankshaft, and cylinder head.',
        contain: true,
      },
    ],
    externalLink: {
      label: 'Watch inspiration build (YouTube)',
      href: 'https://www.youtube.com/watch?v=Us4e-nhESzc',
    },
  },
];
