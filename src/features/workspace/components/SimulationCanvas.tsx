import { useMemo, useRef, useState, type PointerEvent } from 'react';
import {
  Activity,
  Cpu,
  Database,
  HardDrive,
  Maximize2,
  Minus,
  Network,
  Plus,
  RadioTower,
  Rows3,
  Server,
  Users,
} from 'lucide-react';
import type { CanvasEdge, CanvasNode, CanvasPosition, CanvasViewport } from '../../../domain/graph/types';
import type { InfrastructureNodeData, InfrastructureNodeType } from '../../../domain/infrastructure/types';
import type { SimulationResult } from '../../../simulation/types';

const nodeWidth = 228;
const nodeHeight = 112;
const worldWidth = 1600;
const worldHeight = 900;
const minZoom = 0.55;
const maxZoom = 1.5;

type SimulationCanvasProps = {
  nodes: CanvasNode<InfrastructureNodeData>[];
  edges: CanvasEdge[];
  selectedNodeId: string | null;
  connectionSourceId: string | null;
  result: SimulationResult;
  onMoveNode: (nodeId: string, position: CanvasPosition) => void;
  onSelectNode: (nodeId: string | null) => void;
  onStartConnection: (nodeId: string) => void;
  onFinishConnection: (nodeId: string) => void;
};

type DragState =
  | {
      mode: 'node';
      nodeId: string;
      pointerId: number;
      startPointer: CanvasPosition;
      startPosition: CanvasPosition;
    }
  | {
      mode: 'pan';
      pointerId: number;
      startPointer: CanvasPosition;
      startViewport: CanvasViewport;
    };

const iconByType: Record<InfrastructureNodeType, typeof Server> = {
  client: Users,
  'api-gateway': RadioTower,
  'load-balancer': Network,
  'app-server': Server,
  cache: HardDrive,
  database: Database,
  queue: Rows3,
  worker: Cpu,
  monitoring: Activity,
};

export function SimulationCanvas({
  nodes,
  edges,
  selectedNodeId,
  connectionSourceId,
  result,
  onMoveNode,
  onSelectNode,
  onStartConnection,
  onFinishConnection,
}: SimulationCanvasProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [viewport, setViewport] = useState<CanvasViewport>({ x: -32, y: -38, zoom: 0.82 });
  const [dragState, setDragState] = useState<DragState | null>(null);

  const nodeById = useMemo(
    () => new Map(nodes.map((node) => [node.id, node])),
    [nodes],
  );
  const metricsByNodeId = useMemo(
    () => new Map(result.nodeResults.map((nodeResult) => [nodeResult.nodeId, nodeResult])),
    [result.nodeResults],
  );

  function updateZoom(nextZoom: number) {
    setViewport((current) => ({
      ...current,
      zoom: clamp(nextZoom, minZoom, maxZoom),
    }));
  }

  function fitView() {
    setViewport({ x: -28, y: -40, zoom: 0.82 });
  }

  function toWorldPosition(event: PointerEvent<HTMLElement>): CanvasPosition {
    const bounds = stageRef.current?.getBoundingClientRect();
    if (!bounds) {
      return { x: 0, y: 0 };
    }

    return {
      x: (event.clientX - bounds.left - viewport.x) / viewport.zoom,
      y: (event.clientY - bounds.top - viewport.y) / viewport.zoom,
    };
  }

  function beginPan(event: PointerEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    onSelectNode(null);
    setDragState({
      mode: 'pan',
      pointerId: event.pointerId,
      startPointer: { x: event.clientX, y: event.clientY },
      startViewport: viewport,
    });
  }

  function beginNodeDrag(nodeId: string, event: PointerEvent<HTMLDivElement>) {
    const node = nodeById.get(nodeId);
    if (!node) {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    event.stopPropagation();
    onSelectNode(nodeId);
    setDragState({
      mode: 'node',
      nodeId,
      pointerId: event.pointerId,
      startPointer: toWorldPosition(event),
      startPosition: node.position,
    });
  }

  function updateDrag(event: PointerEvent<HTMLDivElement>) {
    if (!dragState || dragState.pointerId !== event.pointerId) {
      return;
    }

    if (dragState.mode === 'pan') {
      const dx = event.clientX - dragState.startPointer.x;
      const dy = event.clientY - dragState.startPointer.y;
      setViewport({
        ...dragState.startViewport,
        x: dragState.startViewport.x + dx,
        y: dragState.startViewport.y + dy,
      });
      return;
    }

    const pointer = toWorldPosition(event);
    const nextPosition = {
      x: snapToGrid(dragState.startPosition.x + pointer.x - dragState.startPointer.x),
      y: snapToGrid(dragState.startPosition.y + pointer.y - dragState.startPointer.y),
    };

    onMoveNode(dragState.nodeId, {
      x: clamp(nextPosition.x, 16, worldWidth - nodeWidth - 16),
      y: clamp(nextPosition.y, 16, worldHeight - nodeHeight - 16),
    });
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (dragState?.pointerId === event.pointerId) {
      setDragState(null);
    }
  }

  return (
    <div className="canvas-shell">
      <div className="canvas-toolbar" aria-label="Canvas controls">
        <button type="button" aria-label="Zoom out" onClick={() => updateZoom(viewport.zoom - 0.1)}>
          <Minus size={16} />
        </button>
        <span>{Math.round(viewport.zoom * 100)}%</span>
        <button type="button" aria-label="Zoom in" onClick={() => updateZoom(viewport.zoom + 0.1)}>
          <Plus size={16} />
        </button>
        <button type="button" aria-label="Fit canvas" onClick={fitView}>
          <Maximize2 size={16} />
        </button>
      </div>

      <div
        ref={stageRef}
        className="canvas-stage"
        onPointerDown={beginPan}
        onPointerMove={updateDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div
          className="canvas-world"
          style={{
            width: worldWidth,
            height: worldHeight,
            transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
          }}
        >
          <svg className="canvas-edges" viewBox={`0 0 ${worldWidth} ${worldHeight}`} aria-hidden="true">
            <defs>
              <marker id="edge-arrow" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto">
                <path d="M2,2 L10,6 L2,10 Z" />
              </marker>
            </defs>
            {edges.map((edge) => {
              const source = nodeById.get(edge.source);
              const target = nodeById.get(edge.target);
              if (!source || !target) {
                return null;
              }

              const path = getEdgePath(source.position, target.position);
              return (
                <g key={edge.id} className="canvas-edge">
                  <path d={path} markerEnd="url(#edge-arrow)" />
                  <circle r="5">
                    <animateMotion dur="2.6s" repeatCount="indefinite" path={path} />
                  </circle>
                </g>
              );
            })}
          </svg>

          {nodes.map((node) => {
            const Icon = iconByType[node.data.type];
            const nodeMetrics = metricsByNodeId.get(node.id);
            const isSelected = selectedNodeId === node.id;
            const isConnectionSource = connectionSourceId === node.id;

            return (
              <div
                key={node.id}
                className={[
                  'canvas-node',
                  isSelected ? 'canvas-node--selected' : '',
                  isConnectionSource ? 'canvas-node--connecting' : '',
                ].join(' ')}
                style={{
                  left: node.position.x,
                  top: node.position.y,
                }}
                onPointerDown={(event) => beginNodeDrag(node.id, event)}
              >
                <button
                  type="button"
                  className="node-port node-port--input"
                  aria-label={`Connect into ${node.data.label}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    onFinishConnection(node.id);
                  }}
                />
                <div className="canvas-node__header">
                  <span className="canvas-node__icon">
                    <Icon size={20} strokeWidth={2.25} />
                  </span>
                  <span>
                    <strong>{node.data.label}</strong>
                    <small>{node.data.type}</small>
                  </span>
                </div>
                <div className="canvas-node__body">
                  <span>
                    <b>{node.data.profile.capacityPerSecond}</b>
                    rps cap
                  </span>
                  <span>
                    <b>{node.data.profile.baseLatencyMs}</b>
                    ms base
                  </span>
                </div>
                <div className="pressure-bar" aria-label={`${nodeMetrics?.utilizationPercent ?? 0}% utilized`}>
                  <span style={{ width: `${nodeMetrics?.utilizationPercent ?? 0}%` }} />
                </div>
                <button
                  type="button"
                  className="node-port node-port--output"
                  aria-label={`Connect from ${node.data.label}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    onStartConnection(node.id);
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      <MiniMap nodes={nodes} viewport={viewport} />
    </div>
  );
}

function MiniMap({
  nodes,
  viewport,
}: {
  nodes: CanvasNode<InfrastructureNodeData>[];
  viewport: CanvasViewport;
}) {
  const scale = 0.09;
  const viewportWidth = 1280 / viewport.zoom;
  const viewportHeight = 720 / viewport.zoom;

  return (
    <div className="mini-map" aria-hidden="true">
      {nodes.map((node) => (
        <span
          key={node.id}
          style={{
            left: node.position.x * scale,
            top: node.position.y * scale,
            width: nodeWidth * scale,
            height: nodeHeight * scale,
          }}
        />
      ))}
      <i
        style={{
          left: Math.abs(viewport.x / viewport.zoom) * scale,
          top: Math.abs(viewport.y / viewport.zoom) * scale,
          width: viewportWidth * scale,
          height: viewportHeight * scale,
        }}
      />
    </div>
  );
}

function getEdgePath(source: CanvasPosition, target: CanvasPosition): string {
  const startX = source.x + nodeWidth;
  const startY = source.y + nodeHeight / 2;
  const endX = target.x;
  const endY = target.y + nodeHeight / 2;
  const curve = Math.max(110, Math.abs(endX - startX) * 0.45);

  return `M ${startX} ${startY} C ${startX + curve} ${startY}, ${endX - curve} ${endY}, ${endX} ${endY}`;
}

function snapToGrid(value: number): number {
  return Math.round(value / 12) * 12;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
