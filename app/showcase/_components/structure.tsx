import type { TocItemData } from "~/ui/toc";

import { slugify } from "~/utils/strings";

export type ShowcaseSection = {
  title: string;
  wide?: boolean;
};

export type ShowcaseGroup = {
  id: string;
  label: string;
  sections: ShowcaseSection[];
};

export const SHOWCASE_GROUPS: ShowcaseGroup[] = [
  {
    id: "foundations",
    label: "Foundations",
    sections: [
      { title: "Typography" },
      { title: "Label" },
      { title: "Kbd" },
      { title: "Separator" },
      { title: "Stack" },
      { title: "Group" },
      { title: "Frame" },
      { title: "Item" },
      { title: "Text With Tooltip" },
    ],
  },
  {
    id: "buttons-actions",
    label: "Buttons & Actions",
    sections: [
      { title: "Button" },
      { title: "Toggle & Toggle Group" },
      { title: "Toolbar" },
      { title: "Action Bar" },
      { title: "Selection Toolbar" },
      { title: "Speed Dial" },
    ],
  },
  {
    id: "form-composition",
    label: "Form Composition",
    sections: [
      { title: "Field" },
      { title: "Form & Fieldset" },
      { title: "Fields Demo", wide: true },
    ],
  },
  {
    id: "text-input",
    label: "Text Input",
    sections: [
      { title: "Input" },
      { title: "Textarea" },
      { title: "Input Group" },
      { title: "Input Password" },
      { title: "Input OTP" },
      { title: "Number Field" },
      { title: "Phone Input" },
      { title: "Mask Input" },
      { title: "Segmented Input" },
      { title: "Editable" },
      { title: "Key Value" },
    ],
  },
  {
    id: "selection",
    label: "Selection",
    sections: [
      { title: "Switch & Checkbox" },
      { title: "Checkbox Group" },
      { title: "Radio Group" },
      { title: "Select" },
      { title: "Combobox" },
      { title: "Autocomplete" },
      { title: "Tags Input" },
      { title: "Listbox" },
      { title: "Mention" },
      { title: "Faceted" },
    ],
  },
  {
    id: "pickers",
    label: "Pickers & Specialized Inputs",
    sections: [
      { title: "Slider" },
      { title: "Angle Slider" },
      { title: "Compare Slider", wide: true },
      { title: "Stepper", wide: true },
      { title: "Rating" },
      { title: "Color Swatch" },
      { title: "Color Picker" },
      { title: "Swap" },
    ],
  },
  {
    id: "date-time",
    label: "Date & Time",
    sections: [
      { title: "Calendar" },
      { title: "Date Picker" },
      { title: "Time Picker" },
      { title: "Relative Time Card" },
    ],
  },
  {
    id: "media-files",
    label: "Media & Files",
    sections: [
      { title: "File Upload", wide: true },
      { title: "Cropper", wide: true },
      { title: "Carousel" },
      { title: "Media Player", wide: true },
      { title: "QR Code" },
    ],
  },
  {
    id: "ai-chat",
    label: "AI & Chat",
    sections: [{ title: "AI Chat", wide: true }],
  },
  {
    id: "containers-disclosure",
    label: "Containers & Disclosure",
    sections: [
      { title: "Card" },
      { title: "Accordion" },
      { title: "Collapsible" },
      { title: "Scroll Area" },
      { title: "Resizable" },
      { title: "Sortable" },
      { title: "Masonry" },
      { title: "Kanban", wide: true },
    ],
  },
  {
    id: "navigation",
    label: "Navigation",
    sections: [
      { title: "Breadcrumb" },
      { title: "Tabs" },
      { title: "Pagination" },
      { title: "Navigation Menu" },
      { title: "Menubar" },
      { title: "Sidebar" },
      { title: "Scroll Spy" },
      { title: "Table of Contents" },
      { title: "Tour", wide: true },
    ],
  },
  {
    id: "overlays",
    label: "Overlays",
    sections: [
      { title: "Tooltip" },
      { title: "Hover Card" },
      { title: "Popover" },
      { title: "Dropdown Menu" },
      { title: "Context Menu" },
      { title: "Dialog" },
      { title: "Alert Dialog" },
      { title: "Responsive Dialog" },
      { title: "Sheet" },
      { title: "Drawer" },
      { title: "Command" },
    ],
  },
  {
    id: "data-display",
    label: "Data Display",
    sections: [
      { title: "Stat" },
      { title: "Avatar" },
      { title: "Meter" },
      { title: "Progress" },
      { title: "Circular Progress" },
      { title: "Gauge" },
      { title: "Table" },
      { title: "Data Table", wide: true },
      { title: "Data Grid", wide: true },
      { title: "Timeline", wide: true },
    ],
  },
  {
    id: "charts",
    label: "Charts",
    sections: [
      { title: "Bar Chart" },
      { title: "Line Chart" },
      { title: "Area Chart" },
      { title: "Pie Chart" },
      { title: "Radial Chart" },
      { title: "Radar Chart" },
    ],
  },
  {
    id: "status-indicators",
    label: "Status & Indicators",
    sections: [
      { title: "Badge" },
      { title: "Badge Overflow" },
      { title: "Status" },
      { title: "Spinner" },
      { title: "Skeleton" },
      { title: "Empty" },
      { title: "FPS" },
    ],
  },
  {
    id: "feedback",
    label: "Feedback",
    sections: [
      { title: "Alert" },
      { title: "Banner" },
      { title: "Toast" },
      { title: "Marquee", wide: true },
    ],
  },
];

export const SHOWCASE_TOC_ITEMS: TocItemData[] = SHOWCASE_GROUPS.flatMap(
  (group) => [
    { depth: 2, id: group.id, title: group.label },
    ...group.sections.map((section) => ({
      depth: 3,
      id: slugify(section.title),
      title: section.title,
    })),
  ]
);

export const SHOWCASE_ALL_SLUGS: string[] = SHOWCASE_GROUPS.flatMap((g) =>
  g.sections.map((s) => slugify(s.title))
);

// TODO: improve grid composition of each Section in exampels
