export type CanvasPosition = {
  x: number;
  y: number;
};

export type CanvasNode<TData> = {
  id: string;
  position: CanvasPosition;
  data: TData;
};

export type CanvasEdge = {
  id: string;
  source: string;
  target: string;
};

export type CanvasViewport = {
  x: number;
  y: number;
  zoom: number;
};
