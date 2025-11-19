import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { MindMapNode, D3Node, D3Link } from '../types';

interface MindMapProps {
  data: MindMapNode;
}

const MindMap: React.FC<MindMapProps> = ({ data }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || !data) return;

    const width = containerRef.current.clientWidth || 800;
    const height = 500; // Fixed height for the view
    
    // Clear previous SVG content
    d3.select(svgRef.current).selectAll("*").remove();

    const svg = d3.select(svgRef.current)
      .attr("width", width)
      .attr("height", height)
      .style("overflow", "visible");

    const g = svg.append("g").attr("transform", `translate(80, ${height / 2})`);

    // Create Hierarchy
    const root = d3.hierarchy(data) as D3Node;
    
    // Create Tree Layout
    const treeLayout = d3.tree<MindMapNode>().size([height - 100, width - 200]);
    treeLayout(root);

    // Draw Links
    g.selectAll(".link")
      .data(root.links())
      .enter()
      .append("path")
      .attr("class", "link")
      .attr("d", d3.linkHorizontal<any, D3Node>()
        .x(d => d.y)
        .y(d => d.x)
      )
      .attr("fill", "none")
      .attr("stroke", "#6366f1")
      .attr("stroke-width", 2)
      .attr("opacity", 0.6);

    // Draw Nodes
    const node = g.selectAll(".node")
      .data(root.descendants())
      .enter()
      .append("g")
      .attr("class", "node")
      .attr("transform", d => `translate(${d.y},${d.x})`);

    node.append("circle")
      .attr("r", 6)
      .attr("fill", "#111")
      .attr("stroke", "#fff")
      .attr("stroke-width", 2);

    node.append("text")
      .attr("dy", "0.31em")
      .attr("x", d => d.children ? -10 : 10)
      .style("text-anchor", d => d.children ? "end" : "start")
      .text(d => d.data.name)
      .style("fill", "#e2e8f0")
      .style("font-size", "12px")
      .style("font-family", "Inter, sans-serif")
      .style("text-shadow", "2px 2px 4px #000");

  }, [data]);

  return (
    <div ref={containerRef} className="w-full overflow-x-auto border border-gray-800 rounded-xl bg-gray-900 p-4">
      <svg ref={svgRef}></svg>
    </div>
  );
};

export default MindMap;