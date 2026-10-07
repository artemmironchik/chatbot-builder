"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  type Announcements,
  type CollisionDetection,
  closestCenter,
  closestCorners,
  DndContext,
  type DndContextProps,
  type DragCancelEvent,
  type DragEndEvent,
  type DraggableAttributes,
  type DraggableSyntheticListeners,
  type DragOverEvent,
  DragOverlay,
  type DragStartEvent,
  type DropAnimation,
  type DroppableContainer,
  defaultDropAnimationSideEffects,
  getFirstCollision,
  KeyboardCode,
  type KeyboardCoordinateGetter,
  KeyboardSensor,
  MeasuringStrategy,
  MouseSensor,
  pointerWithin,
  rectIntersection,
  TouchSensor,
  type UniqueIdentifier,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  type AnimateLayoutChanges,
  arrayMove,
  defaultAnimateLayoutChanges,
  horizontalListSortingStrategy,
  SortableContext,
  type SortableContextProps,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  type ComponentProps,
  type CSSProperties,
  createContext,
  type ReactNode,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import * as ReactDOM from "react-dom";

import { useComposedRefs } from "~/ui/lib/compose-refs";

import { cn } from "~/lib/cn";

const directions: string[] = [
  KeyboardCode.Down,
  KeyboardCode.Right,
  KeyboardCode.Up,
  KeyboardCode.Left,
];

const coordinateGetter: KeyboardCoordinateGetter = (event, { context }) => {
  const { active, droppableRects, droppableContainers, collisionRect } =
    context;

  if (directions.includes(event.code)) {
    event.preventDefault();

    if (!(active && collisionRect)) return;

    const filteredContainers: DroppableContainer[] = [];

    for (const entry of droppableContainers.getEnabled()) {
      if (!entry || entry?.disabled) continue;

      const rect = droppableRects.get(entry.id);

      if (!rect) continue;

      const data = entry.data.current;

      if (data) {
        const { type, children } = data;

        if (type === "container" && children?.length > 0) {
          if (active.data.current?.type !== "container") {
            return;
          }
        }
      }

      switch (event.code) {
        case KeyboardCode.Down:
          if (collisionRect.top < rect.top) {
            filteredContainers.push(entry);
          }
          break;
        case KeyboardCode.Up:
          if (collisionRect.top > rect.top) {
            filteredContainers.push(entry);
          }
          break;
        case KeyboardCode.Left:
          if (collisionRect.left >= rect.left + rect.width) {
            filteredContainers.push(entry);
          }
          break;
        case KeyboardCode.Right:
          if (collisionRect.left + collisionRect.width <= rect.left) {
            filteredContainers.push(entry);
          }
          break;
        default:
          break;
      }
    }

    const collisions = closestCorners({
      active,
      collisionRect,
      droppableContainers: filteredContainers,
      droppableRects,
      pointerCoordinates: null,
    });
    const closestId = getFirstCollision(collisions, "id");

    if (closestId != null) {
      const newDroppable = droppableContainers.get(closestId);
      const newNode = newDroppable?.node.current;
      const newRect = newDroppable?.rect.current;

      if (newNode && newRect) {
        if (newDroppable.id === "placeholder") {
          return {
            x: newRect.left + (newRect.width - collisionRect.width) / 2,
            y: newRect.top + (newRect.height - collisionRect.height) / 2,
          };
        }

        if (newDroppable.data.current?.type === "container") {
          return {
            x: newRect.left + 20,
            y: newRect.top + 74,
          };
        }

        return {
          x: newRect.left,
          y: newRect.top,
        };
      }
    }
  }
};

const ROOT_NAME = "Kanban";
const BOARD_NAME = "KanbanBoard";
const COLUMN_NAME = "KanbanColumn";
const COLUMN_HANDLE_NAME = "KanbanColumnHandle";
const ITEM_NAME = "KanbanItem";
const ITEM_HANDLE_NAME = "KanbanItemHandle";
const OVERLAY_NAME = "KanbanOverlay";

interface KanbanContextValue<T> {
  activeId: UniqueIdentifier | null;
  flatCursor: boolean;
  getItemValue: (item: T) => UniqueIdentifier;
  id: string;
  items: Record<string, T[]>;
  modifiers: DndContextProps["modifiers"];
  orientation: "horizontal" | "vertical";
  setActiveId: (id: UniqueIdentifier | null) => void;
  strategy: SortableContextProps["strategy"];
}

const KanbanContext = createContext<KanbanContextValue<unknown> | null>(null);

function useKanbanContext(consumerName: string) {
  const context = useContext(KanbanContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ROOT_NAME}\``);
  }
  return context;
}

interface GetItemValue<T> {
  /**
   * Callback that returns a unique identifier for each kanban item. Required for array of objects.
   * @example getItemValue={(item) => item.id}
   */
  getItemValue: (item: T) => UniqueIdentifier;
}

export type KanbanProps<T> = Omit<DndContextProps, "collisionDetection"> &
  (T extends object ? GetItemValue<T> : Partial<GetItemValue<T>>) & {
    value: Record<string, T[]>;
    onValueChange?: (columns: Record<string, T[]>) => void;
    onMove?: (
      event: DragEndEvent & { activeIndex: number; overIndex: number }
    ) => void;
    strategy?: SortableContextProps["strategy"];
    orientation?: "horizontal" | "vertical";
    flatCursor?: boolean;
  };

export function Kanban<T>(props: KanbanProps<T>) {
  const {
    value,
    onValueChange,
    modifiers,
    strategy = verticalListSortingStrategy,
    orientation = "horizontal",
    onMove,
    getItemValue: getItemValueProp,
    accessibility,
    flatCursor = false,
    ...kanbanProps
  } = props;

  const id = useId();
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null);
  const lastOverIdRef = useRef<UniqueIdentifier | null>(null);
  const hasMovedRef = useRef(false);
  const sensors = useSensors(
    useSensor(MouseSensor),
    useSensor(TouchSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter,
    })
  );

  const getItemValue = (item: T): UniqueIdentifier => {
    if (typeof item === "object" && !getItemValueProp) {
      throw new Error("`getItemValue` is required when using array of objects");
    }
    return getItemValueProp
      ? getItemValueProp(item)
      : (item as UniqueIdentifier);
  };

  const getColumn = (id: UniqueIdentifier) => {
    if (id in value) return id;

    for (const [columnId, items] of Object.entries(value)) {
      if (items.some((item) => getItemValue(item) === id)) {
        return columnId;
      }
    }

    return null;
  };

  const collisionDetection: CollisionDetection = (args) => {
    if (activeId && activeId in value) {
      return closestCenter({
        ...args,
        droppableContainers: args.droppableContainers.filter(
          (container) => container.id in value
        ),
      });
    }

    const pointerIntersections = pointerWithin(args);
    const intersections =
      pointerIntersections.length > 0
        ? pointerIntersections
        : rectIntersection(args);
    let overId = getFirstCollision(intersections, "id");

    if (!overId) {
      if (hasMovedRef.current) {
        lastOverIdRef.current = activeId;
      }
      return lastOverIdRef.current ? [{ id: lastOverIdRef.current }] : [];
    }

    if (overId in value) {
      const containerItems = value[overId];
      if (containerItems && containerItems.length > 0) {
        const closestItem = closestCenter({
          ...args,
          droppableContainers: args.droppableContainers.filter(
            (container) =>
              container.id !== overId &&
              containerItems.some((item) => getItemValue(item) === container.id)
          ),
        });

        if (closestItem.length > 0) {
          overId = closestItem[0]?.id ?? overId;
        }
      }
    }

    lastOverIdRef.current = overId;
    return [{ id: overId }];
  };

  const onDragStart = (event: DragStartEvent) => {
    kanbanProps.onDragStart?.(event);

    if (event.activatorEvent.defaultPrevented) return;
    setActiveId(event.active.id);
  };

  const onDragOver = (event: DragOverEvent) => {
    kanbanProps.onDragOver?.(event);

    if (event.activatorEvent.defaultPrevented) return;

    const { active, over } = event;
    if (!over) return;

    const activeColumn = getColumn(active.id);
    const overColumn = getColumn(over.id);

    if (!(activeColumn && overColumn)) return;

    if (activeColumn === overColumn) {
      const items = value[activeColumn];
      if (!items) return;

      const activeIndex = items.findIndex(
        (item) => getItemValue(item) === active.id
      );
      const overIndex = items.findIndex(
        (item) => getItemValue(item) === over.id
      );

      if (activeIndex !== overIndex) {
        const newColumns = { ...value };
        newColumns[activeColumn] = arrayMove(items, activeIndex, overIndex);
        onValueChange?.(newColumns);
      }
    } else {
      const activeItems = value[activeColumn];
      const overItems = value[overColumn];

      if (!(activeItems && overItems)) return;

      const activeIndex = activeItems.findIndex(
        (item) => getItemValue(item) === active.id
      );

      if (activeIndex === -1) return;

      const activeItem = activeItems[activeIndex];
      if (!activeItem) return;

      const updatedItems = {
        ...value,
        [activeColumn]: activeItems.filter(
          (item) => getItemValue(item) !== active.id
        ),
        [overColumn]: [...overItems, activeItem],
      };

      onValueChange?.(updatedItems);
      hasMovedRef.current = true;
    }
  };

  const onDragEnd = (event: DragEndEvent) => {
    kanbanProps.onDragEnd?.(event);

    if (event.activatorEvent.defaultPrevented) return;

    const { active, over } = event;

    if (!over) {
      setActiveId(null);
      return;
    }

    if (active.id in value && over.id in value) {
      const activeIndex = Object.keys(value).indexOf(String(active.id));
      const overIndex = Object.keys(value).indexOf(String(over.id));

      if (activeIndex !== overIndex) {
        const orderedColumns = Object.keys(value);
        const newOrder = arrayMove(orderedColumns, activeIndex, overIndex);

        const newColumns: Record<string, T[]> = {};
        for (const key of newOrder) {
          const items = value[key];
          if (items) {
            newColumns[key] = items;
          }
        }

        if (onMove) {
          onMove({ ...event, activeIndex, overIndex });
        } else {
          onValueChange?.(newColumns);
        }
      }
    } else {
      const activeColumn = getColumn(active.id);
      const overColumn = getColumn(over.id);

      if (!(activeColumn && overColumn)) {
        setActiveId(null);
        return;
      }

      if (activeColumn === overColumn) {
        const items = value[activeColumn];
        if (!items) {
          setActiveId(null);
          return;
        }

        const activeIndex = items.findIndex(
          (item) => getItemValue(item) === active.id
        );
        const overIndex = items.findIndex(
          (item) => getItemValue(item) === over.id
        );

        if (activeIndex !== overIndex) {
          const newColumns = { ...value };
          newColumns[activeColumn] = arrayMove(items, activeIndex, overIndex);
          if (onMove) {
            onMove({
              ...event,
              activeIndex,
              overIndex,
            });
          } else {
            onValueChange?.(newColumns);
          }
        }
      }
    }

    setActiveId(null);
    hasMovedRef.current = false;
  };

  const onDragCancel = (event: DragCancelEvent) => {
    kanbanProps.onDragCancel?.(event);

    if (event.activatorEvent.defaultPrevented) return;

    setActiveId(null);
    hasMovedRef.current = false;
  };

  const getDescriptor = (id: UniqueIdentifier) => {
    const isColumn = id in value;
    if (isColumn) {
      return {
        column: null as string | null,
        isColumn,
        position: Object.keys(value).indexOf(String(id)) + 1,
        total: Object.keys(value).length,
      };
    }
    const column = getColumn(id);
    const columnItems = column ? value[column] : undefined;
    return {
      column,
      isColumn,
      position: columnItems
        ? columnItems.findIndex((item) => getItemValue(item) === id) + 1
        : 1,
      total: columnItems?.length ?? 0,
    };
  };

  const announcements: Announcements = {
    onDragCancel({ active }) {
      const isColumn = active.id in value;
      const itemType = isColumn ? "column" : "item";
      return `Dragging was cancelled. ${itemType} was dropped.`;
    },
    onDragEnd({ active, over }) {
      if (!over) return;
      const { isColumn, position, total } = getDescriptor(over.id);
      const itemType = isColumn ? "column" : "item";
      const overColumn = getColumn(over.id);
      const activeColumn = getColumn(active.id);

      if (!isColumn && activeColumn !== overColumn) {
        return `${itemType} was dropped at position ${position} of ${total} in ${overColumn}`;
      }
      return `${itemType} was dropped at position ${position} of ${total}`;
    },
    onDragMove({ active, over }) {
      if (!over) return;
      const { isColumn, position, total } = getDescriptor(over.id);
      const itemType = isColumn ? "column" : "item";
      const overColumn = getColumn(over.id);
      const activeColumn = getColumn(active.id);

      if (!isColumn && activeColumn !== overColumn) {
        return `${itemType} moving to position ${position} of ${total} in ${overColumn}`;
      }
      return `${itemType} moving to position ${position} of ${total}`;
    },
    onDragOver({ active, over }) {
      if (!over) return;
      const { isColumn, position, total } = getDescriptor(over.id);
      const itemType = isColumn ? "column" : "item";
      const overColumn = getColumn(over.id);
      const activeColumn = getColumn(active.id);

      if (!isColumn && activeColumn !== overColumn) {
        return `${itemType} is now at position ${position} of ${total} in ${overColumn}`;
      }
      return `${itemType} is now at position ${position} of ${total}`;
    },
    onDragStart({ active }) {
      const { isColumn, position, total } = getDescriptor(active.id);
      const itemType = isColumn ? "column" : "item";
      return `Picked up ${itemType} at position ${position} of ${total}`;
    },
  };

  const contextValue: KanbanContextValue<unknown> = {
    activeId,
    flatCursor,
    getItemValue: getItemValue as (item: unknown) => UniqueIdentifier,
    id,
    items: value as Record<string, unknown[]>,
    modifiers,
    orientation,
    setActiveId,
    strategy,
  };

  return (
    <KanbanContext.Provider value={contextValue}>
      <DndContext
        collisionDetection={collisionDetection}
        modifiers={modifiers}
        sensors={sensors}
        {...kanbanProps}
        accessibility={{
          announcements,
          screenReaderInstructions: {
            draggable: `
            To pick up a kanban item or column, press space or enter.
            While dragging, use the arrow keys to move the item.
            Press space or enter again to drop the item in its new position, or press escape to cancel.
          `,
          },
          ...accessibility,
        }}
        id={id}
        measuring={{
          droppable: {
            strategy: MeasuringStrategy.Always,
          },
        }}
        onDragCancel={onDragCancel}
        onDragEnd={onDragEnd}
        onDragOver={onDragOver}
        onDragStart={onDragStart}
      />
    </KanbanContext.Provider>
  );
}

const KanbanBoardContext = createContext<boolean>(false);

interface KanbanBoardProps extends useRender.ComponentProps<"div"> {
  children: ReactNode;
}

export function KanbanBoard(props: KanbanBoardProps) {
  const { className, render, ...boardProps } = props;

  const context = useKanbanContext(BOARD_NAME);

  const columns = Object.keys(context.items);

  const defaultProps = {
    "aria-orientation": context.orientation,
    className: cn(
      "flex size-full gap-4",
      context.orientation === "horizontal" ? "flex-row" : "flex-col",
      className
    ),
    "data-orientation": context.orientation,
    "data-slot": "kanban-board",
  } as ComponentProps<"div">;

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, boardProps),
    render,
  });

  return (
    <KanbanBoardContext.Provider value={true}>
      <SortableContext
        items={columns}
        strategy={
          context.orientation === "horizontal"
            ? horizontalListSortingStrategy
            : verticalListSortingStrategy
        }
      >
        {element}
      </SortableContext>
    </KanbanBoardContext.Provider>
  );
}

interface KanbanColumnContextValue {
  attributes: DraggableAttributes;
  disabled?: boolean;
  id: string;
  isDragging?: boolean;
  listeners: DraggableSyntheticListeners | undefined;
  setActivatorNodeRef: (node: HTMLElement | null) => void;
}

const KanbanColumnContext = createContext<KanbanColumnContextValue | null>(
  null
);

function useKanbanColumnContext(consumerName: string) {
  const context = useContext(KanbanColumnContext);
  if (!context) {
    throw new Error(
      `\`${consumerName}\` must be used within \`${COLUMN_NAME}\``
    );
  }
  return context;
}

const animateLayoutChanges: AnimateLayoutChanges = (args) =>
  defaultAnimateLayoutChanges({ ...args, wasDragging: true });

interface KanbanColumnProps extends useRender.ComponentProps<"div"> {
  asHandle?: boolean;
  children: ReactNode;
  disabled?: boolean;
  value: UniqueIdentifier;
}

export function KanbanColumn(props: KanbanColumnProps) {
  const {
    value,
    asHandle,
    disabled,
    className,
    style,
    render,
    ref,
    ...columnProps
  } = props;

  const id = useId();
  const context = useKanbanContext(COLUMN_NAME);
  const inBoard = useContext(KanbanBoardContext);
  const inOverlay = useContext(KanbanOverlayContext);

  if (!(inBoard || inOverlay)) {
    throw new Error(
      `\`${COLUMN_NAME}\` must be used within \`${BOARD_NAME}\` or \`${OVERLAY_NAME}\``
    );
  }

  if (value === "") {
    throw new Error(`\`${COLUMN_NAME}\` value cannot be an empty string`);
  }

  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    animateLayoutChanges,
    disabled,
    id: value,
  });

  const composedRef = useComposedRefs(ref, (node) => {
    if (disabled) return;
    setNodeRef(node);
    if (asHandle) setActivatorNodeRef(node);
  });

  const composedStyle: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    ...style,
  };

  const items = (context.items[value] ?? []).map((item) =>
    context.getItemValue(item)
  );

  const columnContext: KanbanColumnContextValue = {
    attributes,
    disabled,
    id,
    isDragging,
    listeners,
    setActivatorNodeRef,
  };

  const defaultProps = {
    className: cn(
      "aria-disabled:disabled-state flex size-full flex-col gap-2 rounded-lg border bg-muted p-2.5",
      {
        "cursor-default": context.flatCursor,
        "cursor-grab": !isDragging && asHandle && !context.flatCursor,
        "data-dragging:cursor-grabbing": !context.flatCursor,
        "disabled-state": disabled,
        "opacity-50": isDragging,
        "touch-none select-none": asHandle,
      },
      className
    ),
    "data-disabled": disabled,
    "data-dragging": isDragging ? "" : undefined,
    "data-slot": "kanban-column",
    id,
    ref: composedRef,
    style: composedStyle,
    ...(asHandle && !disabled ? attributes : {}),
    ...(asHandle && !disabled ? listeners : {}),
  };

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, columnProps),
    render,
  });

  return (
    <KanbanColumnContext.Provider value={columnContext}>
      <SortableContext
        items={items}
        strategy={
          context.orientation === "horizontal"
            ? horizontalListSortingStrategy
            : verticalListSortingStrategy
        }
      >
        {element}
      </SortableContext>
    </KanbanColumnContext.Provider>
  );
}

interface KanbanColumnHandleProps extends useRender.ComponentProps<"button"> {
  disabled?: boolean;
}

export function KanbanColumnHandle(props: KanbanColumnHandleProps) {
  const { disabled, className, render, ref, ...columnHandleProps } = props;

  const context = useKanbanContext(COLUMN_HANDLE_NAME);
  const columnContext = useKanbanColumnContext(COLUMN_HANDLE_NAME);

  const isDisabled = disabled ?? columnContext.disabled;

  const composedRef = useComposedRefs(ref, (node) => {
    if (isDisabled) return;
    columnContext.setActivatorNodeRef(node);
  });

  const defaultProps = {
    "aria-controls": columnContext.id,
    className: cn(
      "disabled:disabled-state select-none",
      context.flatCursor
        ? "cursor-default"
        : "cursor-grab data-dragging:cursor-grabbing",
      className
    ),
    "data-disabled": isDisabled,
    "data-dragging": columnContext.isDragging ? "" : undefined,
    "data-slot": "kanban-column-handle",
    disabled: isDisabled,
    ref: composedRef,
    type: "button" as const,
    ...(isDisabled ? {} : columnContext.attributes),
    ...(isDisabled ? {} : columnContext.listeners),
  };

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(defaultProps, columnHandleProps),
    render,
  });
}

interface KanbanItemContextValue {
  attributes: DraggableAttributes;
  disabled?: boolean;
  id: string;
  isDragging?: boolean;
  listeners: DraggableSyntheticListeners | undefined;
  setActivatorNodeRef: (node: HTMLElement | null) => void;
}

const KanbanItemContext = createContext<KanbanItemContextValue | null>(null);

function useKanbanItemContext(consumerName: string) {
  const context = useContext(KanbanItemContext);
  if (!context) {
    throw new Error(`\`${consumerName}\` must be used within \`${ITEM_NAME}\``);
  }
  return context;
}

interface KanbanItemProps extends useRender.ComponentProps<"div"> {
  asHandle?: boolean;
  disabled?: boolean;
  value: UniqueIdentifier;
}

export function KanbanItem(props: KanbanItemProps) {
  const {
    value,
    style,
    asHandle,
    disabled,
    className,
    render,
    ref,
    ...itemProps
  } = props;

  const id = useId();
  const context = useKanbanContext(ITEM_NAME);
  const inBoard = useContext(KanbanBoardContext);
  const inOverlay = useContext(KanbanOverlayContext);

  if (!(inBoard || inOverlay)) {
    throw new Error(
      `\`${ITEM_NAME}\` must be used within \`${BOARD_NAME}\` or \`${OVERLAY_NAME}\``
    );
  }

  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ disabled, id: value });

  if (value === "") {
    throw new Error(`\`${ITEM_NAME}\` value cannot be an empty string`);
  }

  const composedRef = useComposedRefs(ref, (node) => {
    if (disabled) return;
    setNodeRef(node);
    if (asHandle) setActivatorNodeRef(node);
  });

  const composedStyle: CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
    ...style,
  };

  const itemContext: KanbanItemContextValue = {
    attributes,
    disabled,
    id,
    isDragging,
    listeners,
    setActivatorNodeRef,
  };

  const defaultProps = {
    className: cn(
      "focus-visible:focus-ring",
      {
        "cursor-default": context.flatCursor,
        "cursor-grab": !isDragging && asHandle && !context.flatCursor,
        "data-dragging:cursor-grabbing": !context.flatCursor,
        "disabled-state": disabled,
        "opacity-50": isDragging,
        "touch-none select-none": asHandle,
      },
      className
    ),
    "data-disabled": disabled,
    "data-dragging": isDragging ? "" : undefined,
    "data-slot": "kanban-item",
    id,
    ref: composedRef,
    style: composedStyle,
    ...(asHandle && !disabled ? attributes : {}),
    ...(asHandle && !disabled ? listeners : {}),
  };

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, itemProps),
    render,
  });

  return (
    <KanbanItemContext.Provider value={itemContext}>
      {element}
    </KanbanItemContext.Provider>
  );
}

interface KanbanItemHandleProps extends useRender.ComponentProps<"button"> {
  disabled?: boolean;
}

export function KanbanItemHandle(props: KanbanItemHandleProps) {
  const { disabled, className, render, ref, ...itemHandleProps } = props;

  const context = useKanbanContext(ITEM_HANDLE_NAME);
  const itemContext = useKanbanItemContext(ITEM_HANDLE_NAME);

  const isDisabled = disabled ?? itemContext.disabled;

  const composedRef = useComposedRefs(ref, (node) => {
    if (isDisabled) return;
    itemContext.setActivatorNodeRef(node);
  });

  const defaultProps = {
    "aria-controls": itemContext.id,
    className: cn(
      "disabled:disabled-state select-none",
      context.flatCursor
        ? "cursor-default"
        : "cursor-grab data-dragging:cursor-grabbing",
      className
    ),
    "data-disabled": isDisabled,
    "data-dragging": itemContext.isDragging ? "" : undefined,
    "data-slot": "kanban-item-handle",
    disabled: isDisabled,
    ref: composedRef,
    type: "button" as const,
    ...(isDisabled ? {} : itemContext.attributes),
    ...(isDisabled ? {} : itemContext.listeners),
  };

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(defaultProps, itemHandleProps),
    render,
  });
}

const KanbanOverlayContext = createContext(false);

const dropAnimation: DropAnimation = {
  sideEffects: defaultDropAnimationSideEffects({
    styles: {
      active: {
        opacity: "0.4",
      },
    },
  }),
};

interface KanbanOverlayProps
  extends Omit<ComponentProps<typeof DragOverlay>, "children"> {
  children?:
    | ReactNode
    | ((params: {
        value: UniqueIdentifier;
        variant: "column" | "item";
      }) => ReactNode);
  container?: Element | DocumentFragment | null;
}

export function KanbanOverlay(props: KanbanOverlayProps) {
  const { container: containerProp, children, ...overlayProps } = props;

  const context = useKanbanContext(OVERLAY_NAME);

  const [mounted, setMounted] = useState(false);

  useLayoutEffect(() => setMounted(true), []);

  const container =
    containerProp ?? (mounted ? globalThis.document?.body : null);

  if (!container) return null;

  const variant =
    context.activeId && context.activeId in context.items ? "column" : "item";

  return ReactDOM.createPortal(
    <DragOverlay
      className={cn(!context.flatCursor && "cursor-grabbing")}
      dropAnimation={dropAnimation}
      modifiers={context.modifiers}
      {...overlayProps}
    >
      <KanbanOverlayContext.Provider value={true}>
        {context.activeId && children
          ? typeof children === "function"
            ? children({
                value: context.activeId,
                variant,
              })
            : children
          : null}
      </KanbanOverlayContext.Provider>
    </DragOverlay>,
    container
  );
}
