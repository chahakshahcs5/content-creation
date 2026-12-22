'use client';

import React, { useRef, useState } from 'react';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Copy,
  GripVertical,
  Palette,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import type { BlockNode, BlockSlideDoc, SlideLayoutResult } from '@/types/blocks';
import type { AspectSpec } from '@/types/studio';

interface InteractiveSlideCanvasProps {
  slide: BlockSlideDoc;
  svg: string;
  layout: SlideLayoutResult;
  aspect: AspectSpec;
  selectedBlockId: string | null;
  onSelectBlock: (blockId: string | null) => void;
  onCycleVariant: (blockId: string) => void;
  onCycleLook: (blockId: string) => void;
  onDuplicateBlock: (blockId: string) => void;
  onDeleteBlock: (blockId: string) => void;
  onMoveBlockRow: (blockId: string, dir: -1 | 1) => void;
  onResizeSplit: (rowId: string, leftBlockId: string, rightBlockId: string, nextLeftSpan: number) => void;
  onResizeRowWeights: (topRowId: string, botRowId: string, deltaRatio: number) => void;
}

const DropZone: React.FC<{
  id: string;
  data: Record<string, unknown>;
  className: string;
  label?: string;
}> = ({ id, data, className, label }) => {
  const { setNodeRef, isOver } = useDroppable({ id, data });
  return (
    <div
      ref={setNodeRef}
      className={`${className} transition-all ${
        isOver
          ? 'bg-rose-500/35 border-2 border-rose-500 opacity-100 scale-100'
          : 'opacity-0 pointer-events-none'
      }`}
    >
      {isOver && label && (
        <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[9px] font-black shadow whitespace-nowrap">
          {label}
        </span>
      )}
    </div>
  );
};

const DraggableBlockOverlay: React.FC<{
  block: BlockNode;
  rowId: string;
  leftPct: number;
  topPct: number;
  widthPct: number;
  heightPct: number;
  selected: boolean;
  hasWarn: boolean;
  warnText?: string;
  span: number;
  onSelect: () => void;
  onCycleVariant: () => void;
  onCycleLook: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onMoveRow: (dir: -1 | 1) => void;
}> = ({
  block,
  rowId,
  leftPct,
  topPct,
  widthPct,
  heightPct,
  selected,
  hasWarn,
  warnText,
  span,
  onSelect,
  onCycleVariant,
  onCycleLook,
  onDuplicate,
  onDelete,
  onMoveRow,
}) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `canvas-${block.id}`,
    data: { kind: 'canvas-block', blockId: block.id, rowId },
  });

  return (
    <div
      ref={setNodeRef}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      style={{
        left: `${leftPct}%`,
        top: `${topPct}%`,
        width: `${widthPct}%`,
        height: `${heightPct}%`,
      }}
      className={`group absolute rounded-lg transition-all cursor-pointer ${
        isDragging
          ? 'opacity-30 ring-2 ring-dashed ring-rose-500 z-30'
          : selected
          ? 'ring-2 ring-rose-500 bg-rose-500/[0.03] z-20'
          : 'hover:ring-2 hover:ring-indigo-400/70 z-10'
      }`}
    >
      {/* Left/Right split drop targets */}
      <DropZone
        id={`drop-left-${rowId}-${block.id}`}
        data={{ target: 'block-left', rowId, blockId: block.id }}
        className="absolute inset-y-1 left-0 w-7 flex items-center justify-center rounded-l-lg z-30"
        label="Split L"
      />
      <DropZone
        id={`drop-right-${rowId}-${block.id}`}
        data={{ target: 'block-right', rowId, blockId: block.id }}
        className="absolute inset-y-1 right-0 w-7 flex items-center justify-center rounded-r-lg z-30"
        label="Split R"
      />

      {/* Warning pill */}
      {hasWarn && (
        <div
          title={warnText}
          className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[9px] font-black flex items-center gap-0.5 shadow z-20"
        >
          <AlertTriangle className="w-2.5 h-2.5" />
          <span>Check</span>
        </div>
      )}

      {/* Floating toolbar when selected */}
      {selected && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute -top-8 left-0 flex items-center gap-0.5 px-1.5 py-1 rounded-lg bg-slate-900 text-white shadow-lg text-[10px] font-bold z-40 whitespace-nowrap"
        >
          <button
            type="button"
            {...listeners}
            {...attributes}
            title="Drag to reorder or split"
            className="p-0.5 hover:bg-white/15 rounded cursor-grab active:cursor-grabbing"
          >
            <GripVertical className="w-3 h-3" />
          </button>
          <span className="px-1 font-mono text-[9px] text-amber-300">{span}/12</span>
          <button type="button" onClick={onCycleVariant} title="Next presentation variant" className="p-1 hover:bg-white/15 rounded">
            <RefreshCw className="w-3 h-3" />
          </button>
          <button type="button" onClick={onCycleLook} title="Next color/surface look" className="p-1 hover:bg-white/15 rounded">
            <Palette className="w-3 h-3" />
          </button>
          <button type="button" onClick={() => onMoveRow(-1)} title="Move row up" className="p-1 hover:bg-white/15 rounded">
            <ArrowUp className="w-3 h-3" />
          </button>
          <button type="button" onClick={() => onMoveRow(1)} title="Move row down" className="p-1 hover:bg-white/15 rounded">
            <ArrowDown className="w-3 h-3" />
          </button>
          <button type="button" onClick={onDuplicate} title="Duplicate block" className="p-1 hover:bg-white/15 rounded">
            <Copy className="w-3 h-3" />
          </button>
          <button type="button" onClick={onDelete} title="Delete block" className="p-1 hover:bg-rose-500/80 rounded text-rose-300 hover:text-white">
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
};

export const InteractiveSlideCanvas: React.FC<InteractiveSlideCanvasProps> = ({
  slide,
  svg,
  layout,
  aspect,
  selectedBlockId,
  onSelectBlock,
  onCycleVariant,
  onCycleLook,
  onDuplicateBlock,
  onDeleteBlock,
  onMoveBlockRow,
  onResizeSplit,
  onResizeRowWeights,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [resizeHint, setResizeHint] = useState<string | null>(null);
  const { setNodeRef: setEmptyRef, isOver: isOverEmpty } = useDroppable({
    id: 'drop-empty-canvas',
    data: { target: 'empty' },
  });

  const { width: W, height: H } = aspect;
  const warnMap = new Map<string, string>();
  layout.warnings.forEach((w) => {
    if (!warnMap.has(w.blockId)) warnMap.set(w.blockId, w.message);
  });

  // Group boxes by row for split handles
  const rowBoxes = new Map<string, typeof layout.boxes>();
  layout.boxes.forEach((box) => {
    const arr = rowBoxes.get(box.rowId) || [];
    arr.push(box);
    rowBoxes.set(box.rowId, arr);
  });

  const startColumnResize = (
    e: React.PointerEvent,
    rowId: string,
    leftBox: (typeof layout.boxes)[number],
    rightBox: (typeof layout.boxes)[number]
  ) => {
    e.stopPropagation();
    e.preventDefault();
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const startX = e.clientX;
    const totalSpan = leftBox.colSpan + rightBox.colSpan;
    const initialLeft = leftBox.colSpan;
    const colPx = (rect.width * (layout.contentRect.w / W)) / 12;

    const onMove = (ev: PointerEvent) => {
      const deltaCols = Math.round((ev.clientX - startX) / Math.max(12, colPx));
      const nextLeft = Math.max(2, Math.min(totalSpan - 2, initialLeft + deltaCols));
      setResizeHint(`${nextLeft} / ${totalSpan - nextLeft}`);
      onResizeSplit(rowId, leftBox.block.id, rightBox.block.id, nextLeft);
    };
    const onUp = () => {
      setResizeHint(null);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const startRowResize = (
    e: React.PointerEvent,
    topRowId: string,
    botRowId: string
  ) => {
    e.stopPropagation();
    e.preventDefault();
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    let lastY = e.clientY;

    const onMove = (ev: PointerEvent) => {
      const dy = (ev.clientY - lastY) / Math.max(120, rect.height);
      if (Math.abs(dy) >= 0.015) {
        onResizeRowWeights(topRowId, botRowId, dy * 6);
        lastY = ev.clientY;
      }
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const isCoverArt =
    slide.role === 'cover' &&
    slide.coverStyleOverride &&
    slide.coverStyleOverride !== 'blocks';

  return (
    <div
      ref={stageRef}
      onClick={() => onSelectBlock(null)}
      style={{ aspectRatio: `${W} / ${H}` }}
      className="relative w-full rounded-2xl border border-stone-300/80 dark:border-white/15 shadow-xl bg-stone-100 dark:bg-zinc-950 select-none"
    >
      {/* Underlying live rendered SVG */}
      <div
        className="w-full h-full rounded-2xl overflow-hidden [&>svg]:w-full [&>svg]:h-full [&>svg]:block"
        dangerouslySetInnerHTML={{ __html: svg }}
      />

      {/* Resize live pill */}
      {resizeHint && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-mono font-bold shadow-xl z-50">
          Columns {resizeHint}
        </div>
      )}

      {/* Cover art notice */}
      {isCoverArt && (
        <div className="absolute inset-0 flex items-end justify-center p-4 pointer-events-none">
          <span className="px-3 py-1 rounded-full bg-black/65 text-white text-[10px] font-bold backdrop-blur-sm">
            Using Curated Cover Art — switch Cover Mode to &ldquo;Blocks&rdquo; in Slide tab to drag blocks here
          </span>
        </div>
      )}

      {/* Empty slide drop zone */}
      {!isCoverArt && layout.boxes.length === 0 && (
        <div
          ref={setEmptyRef}
          className={`absolute inset-6 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 transition-all ${
            isOverEmpty
              ? 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300'
              : 'border-slate-400/50 text-slate-500 dark:text-zinc-400 bg-white/30 dark:bg-black/20'
          }`}
        >
          <span className="text-sm font-extrabold">Drop any block here</span>
          <span className="text-xs">or pick a Starter Slide Preset from the left rail</span>
        </div>
      )}

      {/* Interactive block overlays */}
      {!isCoverArt &&
        layout.boxes.map((box) => (
          <DraggableBlockOverlay
            key={box.block.id}
            block={box.block}
            rowId={box.rowId}
            leftPct={(box.x / W) * 100}
            topPct={(box.y / H) * 100}
            widthPct={(box.w / W) * 100}
            heightPct={(box.h / H) * 100}
            selected={selectedBlockId === box.block.id}
            hasWarn={warnMap.has(box.block.id)}
            warnText={warnMap.get(box.block.id)}
            span={box.colSpan}
            onSelect={() => onSelectBlock(box.block.id)}
            onCycleVariant={() => onCycleVariant(box.block.id)}
            onCycleLook={() => onCycleLook(box.block.id)}
            onDuplicate={() => onDuplicateBlock(box.block.id)}
            onDelete={() => onDeleteBlock(box.block.id)}
            onMoveRow={(dir) => onMoveBlockRow(box.block.id, dir)}
          />
        ))}

      {/* Row before/after drop bars & vertical row-resize dividers */}
      {!isCoverArt &&
        layout.rowBounds.map((rb, idx) => {
          const topPct = (rb.y / H) * 100;
          const botPct = ((rb.y + rb.h) / H) * 100;
          const nextRb = layout.rowBounds[idx + 1];
          const midRowGapPct = nextRb ? ((rb.y + rb.h + nextRb.y) / 2 / H) * 100 : null;
          const rowItems = rowBoxes.get(rb.rowId) || [];

          return (
            <React.Fragment key={rb.rowId}>
              <DropZone
                id={`drop-row-before-${rb.rowId}`}
                data={{ target: 'row-before', rowId: rb.rowId }}
                className="absolute inset-x-4 h-4 -translate-y-1/2 flex items-center justify-center rounded-full z-30"
                label="Insert Row Above"
              />
              {idx === 0 && (
                <div style={{ top: `${Math.max(1, topPct)}%` }} className="absolute inset-x-4 h-4 -translate-y-1/2 z-30">
                  <DropZone
                    id={`drop-first-${rb.rowId}`}
                    data={{ target: 'row-before', rowId: rb.rowId }}
                    className="w-full h-full flex items-center justify-center rounded-full"
                    label="Insert Top Row"
                  />
                </div>
              )}
              <div style={{ top: `${Math.min(98, botPct)}%` }} className="absolute inset-x-4 h-4 -translate-y-1/2 z-30">
                <DropZone
                  id={`drop-row-after-${rb.rowId}`}
                  data={{ target: 'row-after', rowId: rb.rowId }}
                  className="w-full h-full flex items-center justify-center rounded-full"
                  label="Insert Row Below"
                />
              </div>

              {/* Column split resize handles */}
              {rowItems.slice(0, -1).map((leftBox, bi) => {
                const rightBox = rowItems[bi + 1];
                const midX = ((leftBox.x + leftBox.w + rightBox.x) / 2 / W) * 100;
                return (
                  <div
                    key={`csplit-${leftBox.block.id}`}
                    onPointerDown={(e) => startColumnResize(e, rb.rowId, leftBox, rightBox)}
                    title="Drag to resize column split"
                    style={{
                      left: `${midX}%`,
                      top: `${topPct + 2}%`,
                      height: `${Math.max(4, botPct - topPct - 4)}%`,
                    }}
                    className="absolute w-3 -translate-x-1/2 cursor-col-resize z-30 group flex items-center justify-center"
                  >
                    <div className="w-1 h-8 rounded-full bg-rose-500/0 group-hover:bg-rose-500 transition-colors" />
                  </div>
                );
              })}

              {/* Vertical row height resize divider */}
              {nextRb && midRowGapPct !== null && (
                <div
                  onPointerDown={(e) => startRowResize(e, rb.rowId, nextRb.rowId)}
                  title="Drag to adjust row heights"
                  style={{ top: `${midRowGapPct}%` }}
                  className="absolute inset-x-10 h-3 -translate-y-1/2 cursor-row-resize z-30 group flex items-center justify-center"
                >
                  <div className="h-1 w-14 rounded-full bg-rose-500/0 group-hover:bg-rose-500 transition-colors" />
                </div>
              )}
            </React.Fragment>
          );
        })}
    </div>
  );
};
