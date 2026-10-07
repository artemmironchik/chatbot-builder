"use client";

import { parseAsArrayOf, parseAsString, useQueryState } from "nuqs";
import type { ComponentType } from "react";

import { Empty, EmptyDescription, EmptyTitle } from "~/ui/empty";

import { useScrollRestoration } from "~/hooks/use-scroll-restoration";

import { slugify } from "~/utils/strings";

import { AccordionSection } from "./examples/accordion";
import { ActionBarSection } from "./examples/action-bar";
import { AiChatSection } from "./examples/ai-chat";
import { AlertSection } from "./examples/alert";
import { AlertDialogSection } from "./examples/alert-dialog";
import { AngleSliderSection } from "./examples/angle-slider";
import { AutocompleteSection } from "./examples/autocomplete";
import { AvatarSection } from "./examples/avatars";
import { BadgeSection } from "./examples/badge";
import { BadgeOverflowSection } from "./examples/badge-overflow";
import { BannerSection } from "./examples/banner";
import { BreadcrumbSection } from "./examples/breadcrumb";
import { ButtonSection } from "./examples/button";
import { CalendarSection } from "./examples/calendar";
import { CardSection } from "./examples/card";
import { CarouselSection } from "./examples/carousel";
import {
  ChartAreaSection,
  ChartBarSection,
  ChartLineSection,
  ChartPieSection,
  ChartRadarSection,
  ChartRadialSection,
} from "./examples/chart";
import { CheckboxGroupSection } from "./examples/checkbox-group";
import { CircularProgressSection } from "./examples/circular-progress";
import { CollapsibleSection } from "./examples/collapsible";
import { ColorPickerSection } from "./examples/color-picker";
import { ColorSwatchSection } from "./examples/color-swatch";
import { ComboboxSection } from "./examples/combobox";
import { CommandSection } from "./examples/command";
import { CompareSliderSection } from "./examples/compare-slider";
import { ContextMenuSection } from "./examples/context-menu";
import { CropperSection } from "./examples/cropper";
import { DataGridSection } from "./examples/data-grid";
import { DataTableSection } from "./examples/data-table";
import { DatePickerSection } from "./examples/date-picker";
import { DialogSection } from "./examples/dialog";
import { DrawerSection } from "./examples/drawer";
import { DropdownMenuSection } from "./examples/dropdown-menu";
import { EditableSection } from "./examples/editable";
import { EmptySection } from "./examples/empty";
import { FacetedSection } from "./examples/faceted";
import { FieldSection } from "./examples/field";
import { FieldsDemoSection } from "./examples/fields-demo";
import { FileUploadSection } from "./examples/file-upload";
import { FormFieldsetSection } from "./examples/form-fieldset";
import { FpsSection } from "./examples/fps";
import { FrameSection } from "./examples/frame";
import { GaugeSection } from "./examples/gauge";
import { GroupSection } from "./examples/group";
import { HoverCardSection } from "./examples/hover-card";
import { InputSection } from "./examples/input";
import { InputGroupSection } from "./examples/input-group";
import { InputOTPSection } from "./examples/input-otp";
import { InputPasswordSection } from "./examples/input-password";
import { ItemSection } from "./examples/items";
import { KanbanSection } from "./examples/kanban";
import { KbdSection } from "./examples/kbd";
import { KeyValueSection } from "./examples/key-value";
import { LabelSection } from "./examples/label";
import { ListboxSection } from "./examples/listbox";
import { MarqueeSection } from "./examples/marquee";
import { MaskInputSection } from "./examples/mask-input";
import { MasonrySection } from "./examples/masonry";
import { MediaPlayerSection } from "./examples/media-player";
import { MentionSection } from "./examples/mention";
import { MenubarSection } from "./examples/menubar";
import { MeterSection } from "./examples/meter";
import { NavigationMenuSection } from "./examples/navigation-menu";
import { NumberFieldSection } from "./examples/number-field";
import { PaginationSection } from "./examples/pagination";
import { PhoneInputSection } from "./examples/phone-input";
import { PopoverSection } from "./examples/popover";
import { ProgressSection } from "./examples/progress";
import { QrCodeSection } from "./examples/qr-code";
import { RadioGroupSection } from "./examples/radio-group";
import { RatingSection } from "./examples/rating";
import { RelativeTimeCardSection } from "./examples/relative-time-card";
import { ResizableSection } from "./examples/resizable";
import { ResponsiveDialogSection } from "./examples/responsive-dialog";
import { ScrollAreaSection } from "./examples/scroll-area";
import { ScrollSpySection } from "./examples/scroll-spy";
import { SegmentedInputSection } from "./examples/segmented-input";
import { SelectSection } from "./examples/select";
import { SelectionToolbarSection } from "./examples/selection-toolbar";
import { SeparatorSection } from "./examples/separator";
import { SheetSection } from "./examples/sheet";
import { SidebarSection } from "./examples/sidebar";
import { SkeletonSection } from "./examples/skeleton";
import { SliderSection } from "./examples/slider";
import { SortableSection } from "./examples/sortable";
import { SpeedDialSection } from "./examples/speed-dial";
import { SpinnerSection } from "./examples/spinner";
import { StackSection } from "./examples/stack";
import { StatSection } from "./examples/stat";
import { StatusSection } from "./examples/status";
import { StepperSection } from "./examples/stepper";
import { SwapSection } from "./examples/swap";
import { SwitchCheckboxSection } from "./examples/switch-checkbox";
import { TableSection } from "./examples/table";
import { TabsSection } from "./examples/tabs";
import { TagsInputSection } from "./examples/tags-input";
import { TextWithTooltipSection } from "./examples/text-with-tooltip";
import { TextareaSection } from "./examples/textarea";
import { TimePickerSection } from "./examples/time-picker";
import { TimelineSection } from "./examples/timeline";
import { ToastSection } from "./examples/toast";
import { TocSection } from "./examples/toc";
import { ToggleSection } from "./examples/toggle";
import { ToolbarSection } from "./examples/toolbar";
import { TooltipSection } from "./examples/tooltip";
import { TourSection } from "./examples/tour";
import { TypographySection } from "./examples/typography";
import { SectionShell } from "./section";
import { SHOWCASE_ALL_SLUGS, SHOWCASE_GROUPS } from "./structure";

const SHOWCASE_ALL_SLUGS_SET = new Set(SHOWCASE_ALL_SLUGS);

const SECTION_COMPONENTS: Record<string, ComponentType> = {
  accordion: AccordionSection,
  "action-bar": ActionBarSection,
  "ai-chat": AiChatSection,
  alert: AlertSection,
  "alert-dialog": AlertDialogSection,
  "angle-slider": AngleSliderSection,
  "area-chart": ChartAreaSection,
  autocomplete: AutocompleteSection,
  avatar: AvatarSection,
  badge: BadgeSection,
  "badge-overflow": BadgeOverflowSection,
  banner: BannerSection,
  "bar-chart": ChartBarSection,
  breadcrumb: BreadcrumbSection,
  button: ButtonSection,
  calendar: CalendarSection,
  card: CardSection,
  carousel: CarouselSection,
  "checkbox-group": CheckboxGroupSection,
  "circular-progress": CircularProgressSection,
  collapsible: CollapsibleSection,
  "color-picker": ColorPickerSection,
  "color-swatch": ColorSwatchSection,
  combobox: ComboboxSection,
  command: CommandSection,
  "compare-slider": CompareSliderSection,
  "context-menu": ContextMenuSection,
  cropper: CropperSection,
  "data-grid": DataGridSection,
  "data-table": DataTableSection,
  "date-picker": DatePickerSection,
  dialog: DialogSection,
  drawer: DrawerSection,
  "dropdown-menu": DropdownMenuSection,
  editable: EditableSection,
  empty: EmptySection,
  faceted: FacetedSection,
  field: FieldSection,
  "fields-demo": FieldsDemoSection,
  "file-upload": FileUploadSection,
  "form-fieldset": FormFieldsetSection,
  fps: FpsSection,
  frame: FrameSection,
  gauge: GaugeSection,
  group: GroupSection,
  "hover-card": HoverCardSection,
  input: InputSection,
  "input-group": InputGroupSection,
  "input-otp": InputOTPSection,
  "input-password": InputPasswordSection,
  item: ItemSection,
  kanban: KanbanSection,
  kbd: KbdSection,
  "key-value": KeyValueSection,
  label: LabelSection,
  "line-chart": ChartLineSection,
  listbox: ListboxSection,
  marquee: MarqueeSection,
  "mask-input": MaskInputSection,
  masonry: MasonrySection,
  "media-player": MediaPlayerSection,
  mention: MentionSection,
  menubar: MenubarSection,
  meter: MeterSection,
  "navigation-menu": NavigationMenuSection,
  "number-field": NumberFieldSection,
  pagination: PaginationSection,
  "phone-input": PhoneInputSection,
  "pie-chart": ChartPieSection,
  popover: PopoverSection,
  progress: ProgressSection,
  "qr-code": QrCodeSection,
  "radar-chart": ChartRadarSection,
  "radial-chart": ChartRadialSection,
  "radio-group": RadioGroupSection,
  rating: RatingSection,
  "relative-time-card": RelativeTimeCardSection,
  resizable: ResizableSection,
  "responsive-dialog": ResponsiveDialogSection,
  "scroll-area": ScrollAreaSection,
  "scroll-spy": ScrollSpySection,
  "segmented-input": SegmentedInputSection,
  select: SelectSection,
  "selection-toolbar": SelectionToolbarSection,
  separator: SeparatorSection,
  sheet: SheetSection,
  sidebar: SidebarSection,
  skeleton: SkeletonSection,
  slider: SliderSection,
  sortable: SortableSection,
  "speed-dial": SpeedDialSection,
  spinner: SpinnerSection,
  stack: StackSection,
  stat: StatSection,
  status: StatusSection,
  stepper: StepperSection,
  swap: SwapSection,
  "switch-checkbox": SwitchCheckboxSection,
  table: TableSection,
  "table-of-contents": TocSection,
  tabs: TabsSection,
  "tags-input": TagsInputSection,
  "text-with-tooltip": TextWithTooltipSection,
  textarea: TextareaSection,
  "time-picker": TimePickerSection,
  timeline: TimelineSection,
  toast: ToastSection,
  "toggle-toggle-group": ToggleSection,
  toolbar: ToolbarSection,
  tooltip: TooltipSection,
  tour: TourSection,
  typography: TypographySection,
};

export function ShowcaseContent() {
  useScrollRestoration("showcase-scroll-y");

  const [selected] = useQueryState(
    "show",
    parseAsArrayOf(parseAsString)
      .withDefault([])
      .withOptions({ clearOnDefault: true, shallow: true })
  );

  const selectedSet = new Set(
    selected.filter((s) => SHOWCASE_ALL_SLUGS_SET.has(s))
  );

  return (
    <div className="min-w-0 flex-1 border-border border-x" data-showcase-scope>
      {selectedSet.size === 0 ? (
        <div className="flex min-h-[60svh] items-center justify-center">
          <Empty>
            <EmptyTitle>No components selected</EmptyTitle>
            <EmptyDescription>
              Pick components from the sidebar to preview them here.
            </EmptyDescription>
          </Empty>
        </div>
      ) : (
        SHOWCASE_GROUPS.map((group) => {
          const visibleSections = group.sections.filter(({ title }) =>
            selectedSet.has(slugify(title))
          );
          if (visibleSections.length === 0) return null;
          return (
            <section key={group.id}>
              <h2
                className="scroll-mt-6 border-border border-b px-4 pt-6 pb-3 font-semibold text-xl"
                id={group.id}
              >
                {group.label}
              </h2>
              <div className="space-y-4 p-4">
                {visibleSections.map(({ title, wide }) => {
                  const slug = slugify(title);
                  const Component = SECTION_COMPONENTS[slug];
                  if (!Component) return null;
                  return (
                    <SectionShell
                      groupId={group.id}
                      groupLabel={group.label}
                      key={slug}
                      slug={slug}
                      title={title}
                      wide={!!wide}
                    >
                      <Component />
                    </SectionShell>
                  );
                })}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}
