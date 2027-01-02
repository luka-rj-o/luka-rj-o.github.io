export interface CaseMetric {
  value: string;
  label: string;
}

export interface CaseGalleryItem {
  src: string;
  alt: string;
  caption: string;
  wide?: boolean;
  contain?: boolean;
  lightBg?: boolean;
  portrait?: boolean;
}

export interface CaseCadSlide {
  src: string;
  alt: string;
  label: string;
  caption: string;
  lightBg?: boolean;
}

export interface CaseEmbeddedPdf {
  src: string;
  title: string;
  subtitle: string;
  pageCount: number;
  pagePrefix: string;
  itemLabel?: 'Slide' | 'Page' | 'Sheet';
  portrait?: boolean;
}

export interface CaseSection {
  id: string;
  stepLabel?: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  videos?: { src: string; caption: string }[];
  cadCarousel?: CaseCadSlide[];
  cadCarousels?: { title?: string; slides: CaseCadSlide[] }[];
  interactive3D?: 'hue-dini';
  interactivePid?: boolean;
  interactivePidText?: string;
  embeddedPdf?: CaseEmbeddedPdf;
  galleryColumns?: 2 | 3;
  gallery?: CaseGalleryItem[];
}

export interface CaseStudy {
  slug: string;
  category: 'flagship' | 'experience';
  upcoming?: boolean;
  title: string;
  shortTitle: string;
  role: string;
  organization: string;
  dates: string;
  location: string;
  summary: string;
  heroImage: string;
  heroAlt: string;
  heroStudio?: boolean;
  heroStudioLight?: boolean;
  heroPosition?: string;
  heroVideo?: string;
  heroCompare?: {
    leftSrc: string;
    leftAlt: string;
    leftLabel: string;
    rightSrc: string;
    rightAlt: string;
    rightLabel: string;
  };
  metrics: CaseMetric[];
  disclosure?: string;
  experienceResult?: string;
  downloads?: { label: string; href: string }[];
  sections: CaseSection[];
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: 'etched',
    category: 'experience',
    upcoming: true,
    title: 'Next-Gen Cooling Loop Design',
    shortTitle: 'Etched',
    role: 'Thermal / Mechanical Intern',
    organization: 'Etched',
    dates: 'Jan - Apr 2027',
    location: 'San Jose, CA',
    summary:
      'Project details coming soon.',
    heroImage: '',
    heroAlt: 'Etched upcoming placement',
    metrics: [
      { value: 'Upcoming', label: 'Placement status' },
      { value: 'Thermal / Mech', label: 'Engineering focus' },
    ],
    experienceResult:
      'Upcoming thermal and mechanical engineering placement. Case study coming soon.',
    sections: [
      {
        id: 'overview',
        heading: 'Designing Better Thermal Management Solutions',
        paragraphs: [
          'Excited to be joining Etched as a Thermal / Mechanical Intern starting in Jan 2027!'
        ],
      },
    ],
  },
  {
    slug: 'neuralink',
    category: 'flagship',
    title: 'Implant Thermal Design, Simulation & Validation',
    shortTitle: 'Neuralink',
    role: 'Implant – Brain Interfaces Intern',
    organization: 'Neuralink',
    dates: 'May – Aug 2026',
    location: 'Austin, TX',
    summary:
      'Built steady-state COMSOL thermal models, an autonomous air-phantom testing rig with IR imaging and PID control, and a megasonic cleaning process that recovered 30% yield loss on MEMS thin-film electrode arrays.',
    heroImage: './media/neuralink/chamber-rig.webp',
    heroAlt: 'Autonomous thermal test vehicle rig mounted inside an environmental chamber',
    heroPosition: '50% 56%',
    heroVideo: './media/neuralink/thermal-dashboard.mp4',
    metrics: [
      { value: '0.2 °C', label: 'COMSOL peak & trough match' },
      { value: '30%', label: 'MEMS yield loss recovered' },
      { value: '15 runs', label: 'Material & TIM permutations' },
    ],
    experienceResult:
      'Validated next-gen COMSOL thermal models within 0.2 °C and recovered 30% MEMS cleaning yield loss.',
    disclosure:
      'Selected non-proprietary thermal validation work cleared for sharing; cleanroom IP and internal implant geometry remain confidential.',
    sections: [
      {
        id: 'overview',
        heading: 'Overview',
        paragraphs: [
          'My work at Neuralink covered two areas: cleanroom manufacturing yield for MEMS thin-film electrode arrays, and early next-generation implant thermal design and validation.',
          'On the manufacturing side, I developed a megasonic cleaning process for thin-film arrays that recovered 30% yield loss. On the R&D side, I designed the simulation pipeline, test architecture, and automated bench hardware needed to evaluate implant stacks inside a controlled environmental chamber.',
        ],
      },
      {
        id: 'simulation',
        stepLabel: '01 · Simulation',
        heading: 'Simulation & Thermal Modeling',
        paragraphs: [
          'Before building test hardware, I wrote Python analytical and numerical models and built parameterized steady-state 3D COMSOL FEA studies to screen material stacks, thermal interface materials (TIMs), and geometry changes against ISO and FDA temperature constraints.',
        ],
        bullets: [
          'Parameterized steady-state COMSOL FEA models to evaluate next-gen stack layouts quickly.',
          'Identified potting thermal conductivity and stack placement windows minimizing both tissue and electronics peak temperatures.',
        ],
        gallery: [
          {
            src: './media/neuralink/thermals-opt-table.webp',
            alt: 'Global thermal optimization heatmap comparing potting conductivity and stack placement',
            caption: 'Global optimization sweep: potting thermal conductivity vs. stack placement under tissue and electronics temperature limits.',
            wide: true,
            contain: true,
            lightBg: true,
          },
        ],
      },
      {
        id: 'architecture',
        stepLabel: '02 · System Design',
        heading: 'Test Rig Architecture & DAQ Plan',
        paragraphs: [
          'Before assembling the chamber hardware, I mapped out an early proof-of-concept DAQ and control loop around a Beelink Linux mini-PC. A LabJack T8 logs three Type-K thermocouples (TC1 to TC3) with expansion capacity for up to eight TCs, and drives a solid-state relay (SSR) via PID to regulate 5V heater power on a development implant.',
          'Inside the oven, a Zaber rotary stage rotates the test article beneath dual USB FLIR Boson 320 IR cameras (top and side views) so every run captures full 360° surface profiles alongside internal thermocouple readings.',
        ],
        gallery: [
          {
            src: './media/neuralink/highres/thermal-diagram.png',
            alt: 'Early proof-of-concept thermal DAQ and PID control schematic showing Beelink, LabJack T8, SSR, thermocouples, oven, rotary stage, and dual IR cameras',
            caption: 'Control schematic: Beelink host, LabJack DAQ, SSR heater loop, Zaber stage, and dual FLIR IR cameras.',
            wide: true,
            contain: true,
          },
        ],
      },
      {
        id: 'implementation',
        stepLabel: '03 · Implementation',
        heading: 'Hardware Build & Live PID Control',
        paragraphs: [
          'With the schematic locked, I integrated the benchtop environmental chamber with a side-mounted DAQ and control enclosure, machined and assembled the interior extrusion frame holding the rotary stage and dual IR cameras, and deployed a web UI on the Beelink host for live PID tuning and camera monitoring. Integrating everything with a web UI allowed for quick, semi-autonomous iteration on implant hardware permutations, allowing development to proceed quickly.',
          'On the hardware side, I switched from an SSR to a MOSFET switching stage to enable higher PWM clock speeds and a more responsive control loop at lower duty cycles. Oscilloscope validation confirmed clean alignment between command and switched output pulses, letting us gauge implant power dissipation accurately.',
        ],
        galleryColumns: 3,
        gallery: [
          {
            src: './media/neuralink/rig-closeup.webp',
            alt: 'Benchtop environmental chamber with side-mounted DAQ and control enclosure',
            caption: 'Benchtop environmental chamber with side-mounted DAQ and control enclosure.',
            portrait: true,
          },
          {
            src: './media/neuralink/chamber-rig.webp',
            alt: 'Interior optical frame holding mock implant, Zaber rotary stage, dual IR cameras, and matte baffles',
            caption: 'Interior optical frame holding the mock implant, Zaber rotary stage, dual FLIR Boson 320 IR cameras, and matte baffles.',
            portrait: true,
          },
          {
            src: './media/neuralink/highres/mosfet-scope.jpg',
            alt: 'Oscilloscope test showing aligned MOSFET command and output PWM pulses',
            caption: 'Oscilloscope test validating MOSFET command and output pulse alignment for accurate implant power estimation.',
            portrait: true,
          },
          {
            src: './media/neuralink/thermal-grid-3.webp',
            alt: 'Linux-hosted LabJack T8 web UI showing live PID control, thermocouple telemetry, and camera feeds',
            caption: 'Linux-hosted LabJack T8 web UI for live PID control, thermocouple telemetry, and side/top camera feeds.',
            wide: true,
            contain: true,
          },
        ],
        interactivePid: true,
        interactivePidText:
          'On the software side, a well-tuned thermal PID loop was crucial to regulating implant temperatures and rejecting chamber disturbances. Try tuning Kp, Ki, Kd, and thermal interface material (TIM) in the interactive simulation.',
      },
      {
        id: 'testing',
        stepLabel: '04 · Test Execution',
        heading: 'Automated 360° Testing & Reporting',
        paragraphs: [
          'Once instrumented, the rig ran automated steady-state power step sweeps (baseline, multi-step holds, and cooldown), indexing the rotary stage through 0°, 90°, 180°, and 270° and exporting structured thermal reports after each run.',
        ],
        cadCarousel: [
          {
            src: './media/neuralink/thermal-grid-2.webp',
            alt: 'Logged full-run temperature timeline alongside heater duty cycle and modeled power',
            label: 'Full-Run Timeline & Duty',
            caption: 'Automated test report plotting baseline, power-step holds, cooldown, and commanded heater duty cycle.',
            lightBg: true,
          },
          {
            src: './media/neuralink/thermal-grid-1.webp',
            alt: '360-degree top and side FLIR Boson 320 IR captures at 0, 90, 180, and 270 degrees',
            label: '360° FLIR IR Captures',
            caption: 'Automated 360° FLIR Boson 320 top and side IR captures indexed across rotary stage angles.',
            lightBg: true,
          },
        ],
      },
      {
        id: 'iteration',
        stepLabel: '05 · Iteration & Validation',
        heading: 'Refining Test Fidelity & Model Correlation',
        paragraphs: [
          'Early runs exposed radiative reflections off bare metal and uneven surface emissivity. To tighten repeatability, I built a dedicated sample pre-processing and airbrushing station for uniform high-emissivity matte coatings, lined the reflective oven walls with matte-black baffles, added base thermal insulation, and refined chamber stability.',
          'Across 15 hardware test permutations (materials, TIMs, and geometries), these upgrades helped calibrate COMSOL boundary conditions within 0.2 °C of measured peak and trough temperatures and gather real data on hard to simulate effects like TIM deformation and epoxy voids.',
        ],
        gallery: [
          {
            src: './media/neuralink/setup-1.webp',
            alt: 'Sample pre-processing and airbrushing station with spray booth, compressor, and fixture stand',
            caption: 'Sample pre-processing and airbrushing station used to apply uniform high-emissivity matte coatings to test articles before chamber runs.',
            wide: true,
          },
        ],
      },
      {
        id: 'next steps',
        stepLabel: '06 · Future Improvements & Next Steps',
        heading: 'What I\'d Do If I Had Four More Months',
        paragraphs: [
          'Although I\'m very proud of what I was able to accomplish in only two months of work, this project was still ripe with opportunities for further improvement.',
          'Given more time, the biggest change I would make is modifying how power dissipation inside the implant was simulated. Using an external controller for resistive heating was a deliberate trade-off to keep mechanical development moving before PCBA prototypes were ready. However, that simplifying assumption clouds the thermal budget by omitting wireless charging losses, such as hysteresis and eddy currents, which occur during the implant\'s primary mode of operation.',
          'To prepare for a more accurate test, production charging coils were staged on the test apparatus ahead of the electrical engineering push for PCBAs and board-to-board connections, paving the way for firmware-controlled dissipation directly on the implant.',
          'A second foundational change would be replacing the air phantom with a tuned saline gel phantom. This is the approach Neuralink\'s California site uses for its FDA-approved thermal testing, since a tissue-mimicking gel captures real-world thermal behavior far better than air, though at this stage, implants are already hermetically sealed. In development testing, we traded that accuracy for ease of use. Swapping to air made setup faster, cleaner, and far easier to access while iterating quickly on hardware.',
          'Rather than treating speed and fidelity as an all-or-nothing choice, I would aim to bridge the two. Mechanically, that could mean packaging the tuned gel inside modular, sealed cartridges or a quick-release split fixture with compliant contact surfaces, allowing rapid implant swaps without re-pouring gel, recalibrating, or making a mess of the bench. Pairing that hardware with a two-tier workflow, fast air runs for day-to-day screening, tied to periodic gel checkpoints via an empirical air-to-gel correlation, would keep development moving quickly without letting thermal assumptions drift too far from reality.'
        ],
      },
    ],
  },
  {
    slug: 'hue-dini',
    category: 'flagship',
    title: 'HUE-DINI: 4-DOF Autonomous Gantry Robot',
    shortTitle: 'HUE-DINI',
    role: 'Mechanical & Systems Lead · ME 380 Group 8',
    organization: 'University of Waterloo',
    dates: 'Fall 2026',
    location: 'Waterloo, ON',
    summary:
      'Won Best ME 380 Project as voted by professors and students. Built an autonomous 4-DOF cantilevered gantry sorting 20 mm cubes by color and mass using OpenCV, ArUco calibration, a 1 kg load cell, a solenoid end-effector, and distributed ESP32 + Raspberry Pi Zero W control.',
    heroImage: './media/huedini/render-iso-hero.png',
    heroAlt: 'HUE-DINI V3 isometric CAD studio render',
    heroStudio: true,
    metrics: [
      { value: '#1', label: 'Best ME 380 · Faculty & peer vote' },
      { value: '>95%', label: 'Sort success (25 trials / 250 cubes)' },
      { value: '±2 mm', label: 'Centroid accuracy (20.4 s median)' },
    ],
    sections: [
      {
        id: 'overview',
        heading: 'Overview',
        paragraphs: [
          'HUE-DINI V3 is a desktop 4-DOF cantilevered Cartesian gantry built for ME 380 (Mechanical Engineering Design Workshop), where it won Best ME 380 Project as voted by professors and students. The robot maps its build plate via four ArUco fiducials, locates and classifies cubes with OpenCV HSV vision on a Raspberry Pi Zero W, weighs each cube with a carriage-mounted 1 kg load cell, and stacks up to 3.5 blocks high.',
          'Orbit the 3D Onshape model below, or, if you\'d like a taste of what it was like to see HUE-DINI in action, launch the interactive HUE-DINI V3 Gantry Bay game to weigh cubes, stack them on the Target Plinth, and unlock my vault :)',
        ],
      },
      {
        id: 'cad-3d',
        heading: 'Interactive 3D CAD Model',
        paragraphs: [
          'Exported directly from our Onshape assembly, this 3D mesh shows the final HUE-DINI V3 gantry with its powder-blue side feet, off-white linear beams, pastel-pink belt and gripper housings, and MG12C rails.',
        ],
        interactive3D: 'hue-dini',
      },
      {
        id: 'architecture',
        heading: 'Detailed Design Slides (Construction Check #2)',
        paragraphs: [
          'These annotated mechanical and electrical slides come directly from our ME 380 Construction Check #2 design review. They cover the leadscrews, StallGuard sensorless homing, 5 N solenoid end-effector, controller pipeline, and cooled E-Box packaging.',
        ],
        gallery: [
          {
            src: './media/huedini/slides/slide-12-axes.webp',
            alt: 'Construction Check #2 slide labeling X, Y, and Z axes',
            caption: 'X / Y / Z drivetrain: TR8-8 leadscrews, 5 mm rods, MG12C rails, and ST2 belt tensioner.',
            contain: true,
          },
          {
            src: './media/huedini/slides/slide-13-side.webp',
            alt: 'Construction Check #2 side view labeling load cell and NEMA 11 steppers',
            caption: 'Side callouts: 1 kg load cell module, custom end-effector, and NEMA 11 steppers.',
            contain: true,
          },
          {
            src: './media/huedini/slides/slide-14-top.webp',
            alt: 'Construction Check #2 top view labeling ArUco fiducials and StallGuard homing',
            caption: 'Top callouts: quick-connect magnetic X-axis, 4 ArUco fiducials, and StallGuard homing.',
            contain: true,
          },
          {
            src: './media/huedini/slides/slide-15-endeffector.webp',
            alt: 'Construction Check #2 end-effector close-up',
            caption: 'End-effector detail: 5 N DC solenoid, enclosed load cell, camera mount, and belt tensioner.',
            contain: true,
          },
          {
            src: './media/huedini/slides/slide-18-architecture.webp',
            alt: 'HUE-DINI controller architecture diagram',
            caption: 'Distributed electronics architecture: WebSocket GUI ↔ Raspberry Pi Zero W ↔ ESP32 PCB.',
            contain: true,
          },
          {
            src: './media/huedini/slides/slide-19-ebox.webp',
            alt: 'HUE-DINI cooled E-Box packaging diagram',
            caption: 'Packaging: custom ESP32 breakout PCB, RPi Zero W, and 40 mm box-fan cooled enclosure.',
            contain: true,
          },
        ],
      },
      {
        id: 'validation',
        heading: 'Integration, Calibration & Testing',
        paragraphs: [
          'Over 25 autonomous sorting trials (250 cubes), HUE-DINI exceeded a 95% sort success rate with ±0.5 mm centroid placement accuracy, <3° rotational drop-off error, and a 20.39 s median cycle time. Total build cost stayed under budget at $257.38 (excluding compute).',
        ],
        videos: [
          {
            src: './media/huedini/demo.mp4',
            caption: 'Autonomous bench demo: gantry homing, block pickup, and workspace traversal.',
          },
          {
            src: './media/huedini/rotary.mp4',
            caption: 'Rotary end-effector motion study from CAD animation.',
          },
        ],
        cadCarousel: [
          {
            src: './media/huedini/self-test-after.webp',
            alt: 'Overhead vision capture before sort showing detected cube centroids and color labels',
            label: 'Before Sort (Detection)',
            caption: 'Pre-sort overhead vision capture identifying cube centroids, orientations, and colors.',
          },
          {
            src: './media/huedini/self-test-before.webp',
            alt: 'Overhead vision capture after sort trial labeled T1 AFTER with sorted bins and aluminum target stack',
            label: 'After Sort (Audit)',
            caption: 'Post-sort audit frame verifying color bins and self-diagnosing a missed cube.',
          },
        ],
        gallery: [
          {
            src: './media/huedini/hardware-2.webp',
            alt: 'HUE-DINI prototype positioning over colored blocks',
            caption: 'Assembled HUE-DINI prototype executing block detection runs.',
          },
          {
            src: './media/huedini/hardware-3.webp',
            alt: 'ME 380 Group 8 team with HUE-DINI at symposium',
            caption: 'ME 380 Group 8 with the finished robot at the symposium demo.',
          },
          {
            src: './media/huedini/test-report.webp',
            alt: 'HUE-DINI automated validation suite report showing accuracy and load-cell confusion matrix',
            caption: 'Automated validation report summarizing detection accuracy, load-cell confusion matrix, and cycle timing.',
            wide: true,
            contain: true,
          },
        ],
      },
      {
        id: 'symposium',
        heading: 'Final Symposium Presentation',
        paragraphs: [
          'HUE-DINI won Best ME 380 Project at our final symposium! Feel free to browse our deck below and see how HUE-DINI stacked up against the design goals we set out for ourselves in the beginning of the term.',
        ],
        embeddedPdf: {
          src: './docs/Hue-Dini-Symposium.pdf',
          title: 'ME 380 Group 8: Final Symposium Deck',
          subtitle: '19 slides · Design Verification, Specs & Results',
          pageCount: 19,
          pagePrefix: './media/huedini/symposium/slide-',
          itemLabel: 'Slide',
        },
      },
    ],
  },
  {
    slug: 'fsae-uprights',
    category: 'flagship',
    title: '2026 FSAE Uprights & Camber Clevises',
    shortTitle: 'FSAE Suspension',
    role: 'Suspension Sub-Team Member',
    organization: 'UW Formula Electric',
    dates: 'Sep 2023 – Present',
    location: 'Waterloo, ON',
    summary:
      'Led the outboard upright redesign using inverse thermal studies, Ansys structural FEA, and custom MATLAB linkage calculators, cutting cumulative unsprung mass by 29.1% while simplifying encoder mounting.',
    heroImage: './media/fsae/highres/highlight.png',
    heroAlt: 'Two CNC-machined 7075-T6 aluminum 2026 FSAE uprights with wheel studs on the machine shop bench',
    heroPosition: '50% 62%',
    metrics: [
      { value: '-29.1%', label: 'Cumulative upright mass reduction' },
      { value: '-44%', label: 'Encoder mount mass (-3 parts)' },
      { value: '1st Place', label: 'Formula Hybrid + Electric 2025' },
    ],
    downloads: [
      { label: 'Thermal & Structural Report (PDF)', href: './docs/fsae/thermal-structural-upright-report.pdf' },
      { label: 'Front Right Upright (PDF)', href: './docs/fsae/front-right-upright.pdf' },
      { label: 'Rear Right Upright (PDF)', href: './docs/fsae/rear-right-upright.pdf' },
      { label: 'RR Outboard Assembly (PDF)', href: './docs/fsae/rr-outboard-assembly.pdf' },
    ],
    sections: [
      {
        id: 'overview',
        heading: 'Overview',
        paragraphs: [
          'As part of the University of Waterloo Formula Electric suspension sub-team, I redesigned our 2026 front and rear outboard packages to increase contact-patch stiffness, cut unsprung mass, and improve assembly reliability.',
          'The previous-generation vehicle took 1st place at Formula Hybrid + Electric 2025; for 2026 I paired empirical thermal data with thermal-structural FEA and topology optimization to guide design changes and better justify my choices to judges.',
        ],
      },
      {
        id: 'thermal-fea',
        heading: 'Outboard CAD, Thermal Study & Structural FEA',
        paragraphs: [
          'High heat fluxes from brake rotors can soften aluminum alloys during endurance races. To study the severity of these fluxes, I applied peak-hold thermochromic stickers during vehicle testing sessions to measure real operating temperatures, then excecuted an inverse thermal study in Abaqus CAE and performed structural FEA in Ansys Mechanical.',
          'Adjusting local 7075-T6 yield properties for thermal softening (up to ~14% reduction in yeild strength in hotter zones at 99°C) kept structural safety margins realistic while removing unnecessary material in low-stress pockets.',
        ],
        bullets: [
          'Cumulative mass reduced by 29.1% across generations while preserving stiffness and factor-of-safety targets.',
          'Redesigned encoder mount directly into the upright body, cutting 3 components and 44% mass while improving traction-control reliability.',
        ],
        cadCarousel: [
          {
            src: './media/fsae/highres/front-outboard.png',
            alt: 'High-resolution CAD assembly of 2026 front outboard package',
            label: 'Front Outboard',
            caption: '2026 front outboard CAD: brake caliper, rotor, wheel bearing, and integrated encoder assembly.',
            lightBg: true,
          },
          {
            src: './media/fsae/highres/rear-outboard.png',
            alt: 'High-resolution CAD assembly of 2026 rear outboard package',
            label: 'Rear Outboard',
            caption: '2026 rear outboard CAD: split camber clevis, rotor, caliper pickups, and Hall-effect mount.',
            lightBg: true,
          },
          {
            src: './media/fsae/highres/front-upright.png',
            alt: 'Plan view CAD of finalized 2026 front upright body',
            label: 'Front Upright',
            caption: 'Finalized 2026 front upright profile machined from 7075-T6 aluminum billet.',
            lightBg: true,
          },
          {
            src: './media/fsae/highres/rear-upright.png',
            alt: 'Plan view CAD of finalized 2026 rear upright body',
            label: 'Rear Upright',
            caption: 'Finalized 2026 rear upright profile with integrated double-shear pickups.',
            lightBg: true,
          },
        ],
        gallery: [
          {
            src: './media/fsae/car-action.webp',
            alt: 'UW Formula Electric car racing on track',
            caption: 'Vehicle testing session generating thermal and dynamic load data.',
            wide: true,
          },
          {
            src: './media/fsae/pdf/fsae_06.webp',
            alt: 'Ansys equivalent von Mises stress FEA plot on FSAE upright',
            caption: 'Structural Ansys Mechanical FEA stress evaluation on redesigned upright.',
            contain: true,
          },
          {
            src: './media/fsae/highres/thermal-fea.png',
            alt: 'Interpolated Abaqus CAE temperature field on front upright',
            caption: 'Interpolated front upright temperature field in Abaqus CAE using 24 trackside indicator nodes.',
            contain: true,
            lightBg: true,
          },
        ],
      },
      {
        id: 'clevises',
        heading: 'Topology-Optimized Rear Camber Clevises',
        paragraphs: [
          'To squeeze out every last gram of weight savings for the 2026 car, I split our previously interchangeable front and rear clevises into a dedicated rear-only design optimized for the rear control arm geometry\'s primarily axial loads. A custom MATLAB tool transformed suspension linkage loads into clevis forces by inclination angle to set clean FEA boundary conditions.',
          'After running a stiffness-to-mass topology optimization study, I manually post-processed the geometry to prioritize 3-axis manual machinability, cutting mass by 24.1% (46.14 g down to 35.01 g).',
        ],
        cadCarousel: [
          {
            src: './media/fsae/highres/clevis-topop.png',
            alt: 'Ansys 2025 R2 topology optimization mesh for rear camber clevis',
            label: 'Raw Topology Mesh',
            caption: 'Raw stiffness-to-mass topology optimization result in Ansys 2025 R2 before manual DFM post-processing.',
          },
          {
            src: './media/fsae/pdf/fsae_08.webp',
            alt: 'Post-processed machinable rear camber clevis structural FEA',
            label: 'DFM Clevis FEA',
            caption: 'Post-processed machinable rear clevis verified under axial load FEA (-24.1% mass).',
          },
        ],
      },
      {
        id: 'drawings',
        heading: 'Released Drawings & Technical Report',
        paragraphs: [
          'Interested in more of the nitty-gritty? The full 26-page thermal and structural analysis report (2B work term report) is available below, alongside the released manufacturing drawings for the front right upright, rear right upright, and rear right outboard assembly.',
        ],
        embeddedPdf: {
          src: './docs/fsae/thermal-structural-upright-report.pdf',
          title: 'Thermal and Structural Analysis of an FSAE Upright',
          subtitle: '26 pages · Full Work Term Report (Jan 2026)',
          pageCount: 26,
          pagePrefix: './media/fsae/report/page-',
          itemLabel: 'Page',
          portrait: true,
        },
        gallery: [
          {
            src: './media/fsae/drawing-front-right-upright.webp',
            alt: 'Released engineering drawing for Front Right Upright',
            caption: '26_SO016: Front Right Upright manufacturing release drawing.',
            contain: true,
            lightBg: true,
          },
          {
            src: './media/fsae/drawing-rear-right-upright.webp',
            alt: 'Released engineering drawing for Rear Right Upright',
            caption: '26_SO023: Rear Right Upright manufacturing release drawing.',
            contain: true,
            lightBg: true,
          },
          {
            src: './media/fsae/drawing-rr-outboard-assembly.webp',
            alt: 'Released assembly drawing for Rear Right Outboard',
            caption: '26_SO500: Rear Right Outboard Assembly drawing.',
            wide: true,
            contain: true,
            lightBg: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'desktop-cnc',
    category: 'flagship',
    title: 'Desktop CNC Mill',
    shortTitle: 'Desktop CNC',
    role: 'Personal Hardware Build',
    organization: 'Independent Project',
    dates: 'Ongoing',
    location: 'Waterloo, ON',
    summary:
      'Converting a discarded 3D printer into a rigid desktop CNC mill capable of machining aluminum and engineering polymers, backed by cutting-force modeling, FEA deflection checks, and a custom opto-isolated breakout board.',
    heroImage: './media/cnc/img_3950.webp',
    heroAlt: 'Desktop CNC mill frame and control enclosure assembly',
    metrics: [
      { value: '8 μm/N', label: 'Measured gantry stiffness' },
      { value: '±10%', label: 'Measured vs. FEA stiffness' },
      { value: 'Custom PCBA', label: 'Opto-isolated GRBL controller' },
    ],
    sections: [
      {
        id: 'overview',
        heading: 'Overview',
        paragraphs: [
          'This build was an interesting challenge in repurposing extrusions and hardware from an old discarded 3D printer into a high-stiffness desktop mill aimed at cutting aluminum brackets and engineering plastics in-house.',
          'Before selecting hardware, I built a MATLAB-based cutting-force and NEMA 17 torque calculator to determine if the salvaged motors could handle the torque requirements of cutting aluminum. From there, I sized the linear rails, TR8 leadscrews, and gantry braces against structural deflection targets.',
        ],
        gallery: [
          {
            src: './media/cnc/highres/cnc-cad-render.jpg',
            alt: 'Photorealistic CAD render of the desktop CNC mill with linear rails, truss X-axis gantry, and 0.8 kW spindle',
            caption: 'SolidWorks assembly render showing the aluminum extrusion frame, linear rails, truss gantry brace, and air-cooled spindle.',
            wide: true,
            contain: true,
            lightBg: true,
          },
        ],
      },
      {
        id: 'mechanical-electronics',
        heading: 'Gantry Mechanics & Custom Electronics',
        paragraphs: [
          'The mechanical structure combines 12 mm linear rails, TR8 leadscrews, and 3D-printed gusset braces around the extruded aluminum skeleton. Dial-indicator load testing verified the FEA deflection estimate to within ±10% at 8 μm/N.',
          'On the electrical side, I designed, routed, and assembled a custom opto-isolated breakout PCBA (PC817 optocouplers) linking an Arduino running GRBL to DM542 stepper drivers inside a steel enclosure with GX-16 aviation connectors. The rationale behind the isolated PCB was to mitigate EMI noise from the spindle, stepper motors, and VFD that would otherwise trip the limit switch circuits. This came based on research of other open-source desktop CNC builds which commonly ran into issues with EMI.',
        ],
        gallery: [
          {
            src: './media/cnc/highres/cnc-fea.png',
            alt: 'High-resolution SolidWorks von Mises stress FEA plot on desktop CNC gantry frame (0 to 35 MPa)',
            caption: 'SolidWorks von Mises stress FEA (0–35 MPa) and gantry deflection check verified within ±10% at 8 μm/N.',
            wide: true,
            contain: true,
            lightBg: true,
          },
          {
            src: './media/cnc/img_3951.webp',
            alt: 'Internal layout of steel CNC electronics enclosure',
            caption: 'DM542 stepper drivers, 24V PSU, and GX-16 bulkheads inside the steel control enclosure.',
          },
          {
            src: './media/cnc/highres/cnc-pcb.png',
            alt: 'Arduino Uno R3 alongside custom opto-isolated 3-axis CNC breakout board with PC817 optocouplers',
            caption: 'Arduino Uno R3 alongside the custom opto-isolated 3-axis CNC breakout board.',
          },
        ],
      },
    ],
  },
  {
    slug: 'inertia',
    category: 'experience',
    title: 'Raz-Rize & Product Development',
    shortTitle: 'Inertia PD',
    role: 'Product Development Intern',
    organization: 'Inertia Product Development',
    dates: 'Sep – Dec 2025',
    location: 'Toronto, ON',
    summary:
      'Designed structural ISO 17966-compliant components for assistive mobility hardware, applied GD&T to keep feature variation ≤100 μm, ran Siemens Innovision FEA, and used DOEs to cut rotary seal assembly effort by 54%.',
    heroImage: './media/inertia/highres/highlight.png',
    heroAlt: 'Raz-Rize assistive mobility chair isometric CAD assembly',
    heroStudio: true,
    heroStudioLight: true,
    metrics: [
      { value: '7200 N', label: 'Static-equivalent shock load' },
      { value: '≤100 μm', label: 'Max GD&T feature variation' },
      { value: '-54%', label: 'Rotary seal assembly effort' },
    ],
    experienceResult:
      'Designed 7200 N ISO 17966 actuator interfaces, cut rotary seal assembly effort 54%, and released 30+ GD&T drawings.',
    downloads: [
      { label: 'Armrest Mount LH, DWG 18439 (PDF)', href: './docs/inertia/18439-armrest-mount-lh-rize.pdf' },
    ],
    disclosure:
      'Selected client-cleared engineering excerpts and prototype casting drawing; proprietary client assemblies remain confidential.',
    sections: [
      {
        id: 'overview',
        heading: 'Overview',
        paragraphs: [
          'At Inertia Product Development, a Toronto-based consultancy working across medical devices, clean energy, and consumer hardware, I owned mechanical design, structural analysis, and manufacturing release tasks across a few concurrent client projects.',
        ],
      },
      {
        id: 'raz-rize',
        heading: 'Raz-Rize Assistive Device (ISO 17966)',
        paragraphs: [
          'One of my main projects was the Raz-Rize mobility chair, where I redesigned structural leg- and back-support subsystems, including an investment-cast 304 stainless steel linear actuator adapter rated for 7200 N static-equivalent shock loading and an adjustable extended leg rest (ELR) assembly.',
          'Once iterations passed hand calculations and structural FEA under ISO 17966:2016, I completed tolerance stack-ups, aided in the release process of manufacturing drawings, inspected incoming prototypes, and shock-tested the back-support assembly.',
        ],
        cadCarousel: [
          {
            src: './media/inertia/highres/cast-mount-fea-1.png',
            alt: 'Cast mount FEA von Mises stress plot showing 272.2 MPa peak',
            label: 'Stress Hotspot',
            caption: 'Structural FEA isolating peak stress on the cast 304 SS mount rib under 7200 N load.',
            lightBg: true,
          },
          {
            src: './media/inertia/highres/cast-mount-fea-2.png',
            alt: 'Cast mount equivalent strain FEA distribution plot',
            label: 'Equivalent Strain',
            caption: 'Equivalent strain distribution verifying fillet transitions and load paths across the casting.',
            lightBg: true,
          },
        ],
        gallery: [
          {
            src: './media/inertia/src-1773681824049.webp',
            alt: 'Physical cast actuator adapter mounted on frame',
            caption: 'First-article machined prototype inspected and assembled for load testing.',
            portrait: true,
          },
          {
            src: './media/inertia/src-img_2892.webp',
            alt: 'Machined test assembly on bench',
            caption: 'Supporting mechanical sub-assembly prepared for validation testing.',
            portrait: true,
          },
          {
            src: './media/inertia/highres/extended-leg-rest.png',
            alt: 'Adjustable extended leg rest bracket CAD assembly',
            caption: 'Custom adjustable Extended Leg Rest (ELR) clamp and pivot mechanism CAD.',
            wide: true,
            contain: true,
            lightBg: true,
          },
        ],
      },
      {
        id: 'drawing',
        heading: '304 SS Armrest Mount Release Candidate',
        paragraphs: [
          'I prepared and modified many release candidate drawings in my time at inertia. Below is an example of a Two-sheet ASME Y14.5M / Y14.8 prototype release drawing for the AISI 304 investment-cast left-hand Raz-Rize armrest mount. Browse both sheets below or open the full vector PDF.',
        ],
        embeddedPdf: {
          src: './docs/inertia/18439-armrest-mount-lh-rize.pdf',
          title: 'Armrest Mount LH, Rize (DWG 18439, Rev A)',
          subtitle: '2 sheets · ASME Y14.5M / Y14.8 AISI 304 Investment Casting',
          pageCount: 2,
          pagePrefix: './media/inertia/drawing/sheet-',
          itemLabel: 'Sheet',
        },
      },
      {
        id: 'additional',
        heading: 'Injection Molding, FEA & DOEs',
        paragraphs: [
          'Alongside Raz-Rize, I contributed design-for-manufacturing, FEA, and DOE engineering across three additional client products:',
        ],
        bullets: [
          'Redesigned 6 drive and enclosure components on a high-power aluminum-air cell for high-cycle injection molding.',
          'Performed FEA for Siemens Innovision to confirm a die change would not degrade user experience.',
          'Applied GD&T across weldments and investment castings (30+ drawings) to hold feature variation ≤100 μm.',
          'Ran DOEs guiding hub geometry updates that lowered rotary seal assembly effort by 54% and wear by 33%.',
        ],
      },
    ],
  },
  {
    slug: 'toyota',
    category: 'experience',
    title: '2026 RAV4 Pilot Engineering',
    shortTitle: 'Toyota (TMMC)',
    role: 'Assembly Engineering Analyst',
    organization: 'Toyota Motor Manufacturing Canada',
    dates: 'Jan – Apr 2025',
    location: 'Cambridge, ON',
    summary:
      'Redesigned 2000 kg conveyance dollies (25.1% lighter, $399k+ saved) and built an automated wireless knee-panel airbag QC device achieving 100% fault detection on the pre-release 2026 RAV4.',
    heroImage: './media/tmmc/final-proto.webp',
    heroAlt: 'Final fabricated lightweight DTL-L conveyance dolly prototype on the TMMC floor',
    heroPosition: '50% 45%',
    metrics: [
      { value: '-25.1%', label: 'Dolly mass reduction (FOS 2.4+)' },
      { value: '$399k+', label: 'Projected procurement savings' },
      { value: '100%', label: 'Airbag QC fault detection' },
    ],
    experienceResult:
      'Cut dolly mass 25.1% ($399k+ saved) and achieved 100% fault detection on a RAV4 airbag QC prototype.',
    disclosure:
      'Shared work reflects approved non-confidential pilot engineering metrics and hardware photos.',
    sections: [
      {
        id: 'dollies',
        heading: 'DTL-L Material Conveyance Dolly Lightweighting',
        paragraphs: [
          'Working between assembly and conveyance teams during the 2026 RAV4 launch, I was tasked with the open-ended R&D project of making TMMC\'s 2,000kg capacity workhorse Direct-to-Line (DTL) dolly series safer, more ergonomic and manufacturable by reducing mass. I began by gathering accelerometer and linear distance logs from the plant floor to characterize real floor shock loads on heavy conveyance dollies.',
          'Combining analytical estimates with structural FEA allowed me to remove excess steel in the caster brackets and tow structure, and justifying a broad-strokes switch from 3/16" to 1/8" HSS for most stuctural members while holding a 2.4+ factor of safety. The redesigned prototype came out 25.1% lighter and ~19% cheaper ($399k+ projected savings across the planned $2.1M procurement), with a 12.9% shorter stopping distance.',
        ],
        cadCarousels: [
          {
            title: 'DTL Dolly CAD: Before & After',
            slides: [
              {
                src: './media/tmmc/highres/dtl-before.png',
                alt: 'Baseline DTL conveyance dolly CAD model before lightweighting',
                label: 'Before (Baseline)',
                caption: 'DTL dolly weldment featuring solid gusseted caster brackets and boxed rails.',
                lightBg: true,
              },
              {
                src: './media/tmmc/highres/dtl-after.png',
                alt: 'Redesigned lightweight DTL-L conveyance dolly CAD model',
                label: 'After (-25.1% Mass)',
                caption: 'Lightweight DTL-L redesign with pocketed caster mounts and optimized tow structure (-25.1% mass, FOS 2.4+).',
                lightBg: true,
              },
            ],
          },
          {
            title: 'Structural FEA Verification',
            slides: [
              {
                src: './media/tmmc/fea-dolly.webp',
                alt: 'Full DTL-L dolly structural FEA plot',
                label: 'Full Dolly FEA',
                caption: 'Full conveyance dolly structural FEA under peak rated deck loading.',
              },
              {
                src: './media/tmmc/fea-tongue-before.webp',
                alt: 'Original dolly tongue FEA showing stress hotspots',
                label: 'Tongue (Before)',
                caption: 'Baseline tow-tongue FEA isolating high-stress failure zones.',
              },
              {
                src: './media/tmmc/fea-tongue-after.webp',
                alt: 'Rectified dolly tongue FEA showing reduced stress concentration',
                label: 'Tongue (After)',
                caption: 'Updated tow-tongue reinforcement lowering peak stress concentrations.',
              },
            ],
          },
        ],
        gallery: [
          {
            src: './media/tmmc/final-proto.webp',
            alt: 'Final fabricated lightweight dolly prototype',
            caption: 'Final fabricated lightweight DTL-L dolly prototype on the plant floor.',
            wide: true,
          },
        ],
      },
      {
        id: 'airbag',
        heading: 'Safety-Critical Airbag QC Device',
        paragraphs: [
          'On the assembly side of things, I led the design, electronics, prototyping, and pre-release testing of a handheld poka-yoke verification tool for the 2026 RAV4 knee-panel airbag. The enclosure integrates microswitches, magnetic proximity sensors, and a radio transmitter tied into lineside PLC / Andon signaling.',
          'Due to an updated instrument panel bracing design on the 2026 Rav4, the knee-panel airbag could potentially be installed in two different orientations with equal physical fit, creating a safety risk that required verification. Attempts to coordinate with external engineering consultants on a solution were not fruitful, so I took the initiative to develop an in-house solution.',
          'Over its month-long trial, the device caught 100% of seeded installation faults, earning approval for continued development and staged rollout across Cambridge, Woodstock, Kentucky, and Tahara, Japan.',
        ],
        cadCarousel: [
          {
            src: './media/tmmc/highres/pokayoke-front.png',
            alt: 'Transparent front CAD view of handheld airbag poka-yoke QC tool',
            label: 'Front CAD',
            caption: 'Front translucent CAD showing embedded microswitches, fasteners, and sensor cavity.',
          },
          {
            src: './media/tmmc/highres/pokayoke-rear.png',
            alt: 'Rear CAD view of handheld airbag poka-yoke QC tool',
            label: 'Rear CAD',
            caption: 'Rear CAD showing datum seating surfaces, alignment bosses, and switch plungers.',
          },
          {
            src: './media/tmmc/highres/pokayoke-install.png',
            alt: 'Prototype airbag poka-yoke tool seating against pre-release RAV4 chassis with green indicator lit',
            label: 'Chassis Trial',
            caption: 'Line trial on a pre-release 2026 RAV4 knee-panel bracket with pass LED illuminated.',
          },
        ],
        gallery: [
          {
            src: './media/tmmc/airbag-bom.webp',
            alt: 'High-resolution exploded assembly drawing and BOM for airbag poka-yoke tool',
            caption: 'Draft assembly drawing and BOM for the knee-panel airbag QC tool.',
            wide: true,
            contain: true,
            lightBg: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'north-star',
    category: 'experience',
    title: 'PLC Weld Optimization & Quality Fixtures',
    shortTitle: 'North Star',
    role: 'Process Engineering Intern',
    organization: 'North Star Windows & Doors',
    dates: 'May – Aug 2024',
    location: 'St. Thomas, ON',
    summary:
      'Optimized automated PVC welder PLC parameters with a Design of Experiments to cut cycle time by 38% (+$340k/yr estimated output) and fabricated quick-deploy miter saw QC fixtures that cut test time by 24%.',
    heroImage: './media/northstar/welder-floor.webp',
    heroAlt: 'Automated Urban PVC welder equipment at North Star Windows and Doors',
    metrics: [
      { value: '-38%', label: 'PVC weld cycle time' },
      { value: '+$340k', label: 'Estimated annual output gain' },
      { value: '-24%', label: 'QC testing cycle time' },
    ],
    experienceResult:
      'Reduced PVC weld cycle time 38% via DOE (+$340k/yr output) and cut miter saw QC test time 24%.',
    sections: [
      {
        id: 'doe',
        heading: 'Automated PVC Welder DOE',
        paragraphs: [
          'Cycle times on North Star\'s automated heat-based PVC welders had been raised to accommodate new glass-filled coextrusion profiles (UltraStar line), creating a line bottleneck, as fusion and heating times for this glass-filled polymer were much higher than that of standard PVC.',
          'I designed and executed a Taguchi Array DOE across pressure, temperature, and time parameters inside the PLC, examining broken welds under a digital microscope to assess weld integrity. Pairing break force testing with microscopic analysis, I was able to develop optimized parameters that cut station cycle time by 38%, adding an estimated $340k+ in annual throughput without sacrificing weld integrity.',
        ],
        gallery: [
          {
            src: './media/northstar/welder-floor.webp',
            alt: 'Urban PVC welder line view',
            caption: 'Four post PVC welder optimized during the DOE.',
          },
          {
            src: './media/northstar/welder-iso.webp',
            alt: 'Automated PVC welder isometric machine render',
            caption: 'Isometric CAD reference of the automated PVC welder.',
            contain: true,
            lightBg: true,
          },
          {
            src: './media/northstar/doe-chart.webp',
            alt: 'DOE fault rate chart across weld parameters',
            caption: 'DOE comparison charting fault rates, break force, and weld integrity across parameter runs.',
            wide: true,
            contain: true,
            lightBg: true,
          },
        ],
      },
      {
        id: 'fixtures',
        heading: 'Safety & Quality Testing Fixtures',
        paragraphs: [
          'To speed up routine weld verification and reduce operator exposure, I modeled and fabricated quick-deploy saw fixtures that securely constrained test corners, cutting QC test cycle times by 24% while improving repeatability.',
          'Separately, I investigated elevated breakage rates, updated sealing nozzle CAD, and worked with technicians and maintenence teams on the floor to cut remakes by 15%.',
        ],
        gallery: [
          {
            src: './media/northstar/img_1306.webp',
            alt: 'Quick-deploy miter saw testing fixture',
            caption: 'Quick-deploy saw fixture engineered to constrain PVC corner test pieces.',
            portrait: true,
          },
          {
            src: './media/northstar/img_1188.webp',
            alt: 'Broken PVC corner weld under fracture inspection',
            caption: 'Post-mortem corner weld inspection used to score failure modes.',
            portrait: true,
          },
          {
            src: './media/northstar/img_1329.webp',
            alt: 'Frame brace fitment verification inside a window profile extrusion',
            caption: 'Frame brace fitment verification inside a window profile extrusion.',
          },
          {
            src: './media/northstar/frame-brace-1.webp',
            alt: 'Frame brace CAD render',
            caption: 'Redesigned frame brace CAD model.',
            contain: true,
          },
        ],
      },
    ],
  },
];

export const FLAGSHIP_SLUGS = ['neuralink', 'hue-dini', 'fsae-uprights', 'desktop-cnc'] as const;
export const EXPERIENCE_SLUGS = ['etched', 'neuralink', 'inertia', 'toyota', 'north-star'] as const;

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((c) => c.slug === slug);
}
