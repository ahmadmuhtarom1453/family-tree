import { useEffect, useState, useCallback } from "react";
import ReactFlow, { Controls, Background } from "reactflow";
import "reactflow/dist/style.css";

import dagre from "dagre";
import { db } from "../services/firebase";
import { collection, onSnapshot } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

const nodeWidth = 170;
const nodeHeight = 100;

// 🔥 DAGRE LAYOUT
const getLayoutedElements = (nodes, edges) => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  dagreGraph.setGraph({
    rankdir: "TB",
    nodesep: 100,
    ranksep: 150,
  });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, {
      width: nodeWidth,
      height: nodeHeight,
    });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  return nodes.map((node) => {
    const pos = dagreGraph.node(node.id);

    return {
      ...node,
      position: {
        x: pos.x - nodeWidth / 2,
        y: pos.y - nodeHeight / 2,
      },
    };
  });
};

export default function FamilyTree() {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [searchName, setSearchName] = useState("");

  const navigate = useNavigate();

  // 🔥 GET DESCENDANTS
  const getDescendants = (rootId, persons) => {
    let result = [];

    const findChildren = (parentId) => {
      const children = persons.filter(
        (p) => p.fatherId === parentId || p.motherId === parentId,
      );

      children.forEach((child) => {
        result.push(child);
        findChildren(child.id);
      });
    };

    findChildren(rootId);
    return result;
  };

  // 🔥 FILTER TREE (pakai useCallback biar aman dependency)
  const filterTree = useCallback(
    (persons) => {
      if (!searchName) return persons;

      const found = persons.find((p) =>
        p.name?.toLowerCase().includes(searchName.toLowerCase()),
      );

      if (!found) return [];

      const descendants = getDescendants(found.id, persons);

      return [found, ...descendants];
    },
    [searchName],
  );

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "persons"), (snapshot) => {
      let persons = [];

      snapshot.forEach((doc) => {
        persons.push({ id: doc.id, ...doc.data() });
      });

      const filtered = filterTree(persons);

      // 🔥 SET LOOKUP (ganti .find())
      const validNodeIds = new Set(filtered.map((p) => p.id));

      let nodesData = [];
      let edgesData = [];
      let spouseEdges = [];
      const spouseSet = new Set(); // 🔥 dedup global

      filtered.forEach((data) => {
        const id = data.id;

        // 🔵 NODE
        nodesData.push({
          id,
          data: {
            label: (
              <div style={{ textAlign: "center" }}>
                {data.photo && (
                  <img
                    src={data.photo}
                    alt=""
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: "50%",
                      objectFit: "cover",
                      marginBottom: 5,
                    }}
                  />
                )}
                <div style={{ fontWeight: "bold" }}>{data.name}</div>
                <div style={{ fontSize: 12 }}>
                  {data.gender === "male" ? "Laki-laki" : "Perempuan"}
                </div>
              </div>
            ),
          },
          position: { x: 0, y: 0 },
          style: {
            background: data.gender === "male" ? "#dbeafe" : "#fce7f3",
            border:
              data.gender === "male"
                ? "2px solid #3b82f6"
                : "2px solid #ec4899",
            padding: 10,
            borderRadius: 8,
            cursor: "pointer",
          },
        });

        // 🔗 EDGE AYAH
        if (data.fatherId && validNodeIds.has(data.fatherId)) {
          edgesData.push({
            id: `f-${data.fatherId}-${id}`,
            source: data.fatherId,
            target: id,
            type: "step",
          });
        }

        // 🔗 EDGE IBU
        if (data.motherId && validNodeIds.has(data.motherId)) {
          edgesData.push({
            id: `m-${data.motherId}-${id}`,
            source: data.motherId,
            target: id,
            type: "step",
          });
        }

        // ❤️ PASANGAN
        if (
          data.fatherId &&
          data.motherId &&
          validNodeIds.has(data.fatherId) &&
          validNodeIds.has(data.motherId)
        ) {
          const key = `${data.fatherId}-${data.motherId}`;

          if (!spouseSet.has(key)) {
            spouseSet.add(key);

            spouseEdges.push({
              id: `spouse-${key}`,
              source: data.fatherId,
              target: data.motherId,
              type: "straight",
              animated: true,
              style: {
                stroke: "#999",
                strokeDasharray: "5,5",
              },
            });
          }
        }
      });

      // 🔥 FINAL EDGE FILTER (double safety)
      const finalEdges = [...edgesData, ...spouseEdges].filter(
        (e) => validNodeIds.has(e.source) && validNodeIds.has(e.target),
      );

      const layoutedNodes = getLayoutedElements(nodesData, edgesData);

      setNodes(layoutedNodes);
      setEdges(finalEdges);
    });

    return () => unsubscribe();
  }, [filterTree]);

  return (
    <div style={{ marginTop: 20 }}>
      <h3>Diagram Silsilah</h3>

      {/* 🔍 SEARCH */}
      <div className="mb-3 d-flex gap-2">
        <input
          type="text"
          className="form-control"
          placeholder="Cari nama (misal: Ayah)"
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
        />

        <button className="btn btn-secondary" onClick={() => setSearchName("")}>
          Reset
        </button>
      </div>

      {/* 🌳 DIAGRAM */}
      <div style={{ height: 600 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          fitView
          onNodeClick={(e, node) => navigate(`/person/${node.id}`)}
        >
          <Controls />
          <Background gap={20} size={1} />
        </ReactFlow>
      </div>
    </div>
  );
}
