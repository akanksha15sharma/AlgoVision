/** Pure, immutable teaching traces. Storage order is logical; circular queues also track physical front. */
export const structureIds = ["array", "singly", "doubly", "circular", "stack", "queue", "circularQueue", "deque"] as const;
export type Structure = typeof structureIds[number];
export type Operation = "insert" | "delete" | "update" | "access" | "search" | "traverse" | "push" | "pop" | "peek" | "enqueue" | "dequeue" | "pushFront" | "pushBack" | "popFront" | "popBack" | "peekFront" | "peekBack";
export type Item = { id: number; value: number };
export type Model = { kind: Structure; items: Item[]; capacity: number; front: number; nextId: number };
export type LabFrame = { visual?: ReturnType<typeof import("./layout").layout>; model: Model; active: number[]; floating?: Item; detached?: number; slots?: Record<number, number>; line: number; message: string; reads: number; writes: number; links: number; status: "working" | "done" | "error"; result?: number };
export type Spec = { id: Operation; label: string; value?: boolean; index?: boolean; time: string; space: string; code: string[]; note: string };
export const structures: Record<Structure, { name: string; subtitle: string; invariant: string; accent: string }> = {
  array: { name: "Array", subtitle: "Contiguous slots. Direct access.", invariant: "Indices are zero-based. Insertion and deletion shift later elements. Capacity is fixed for this lab.", accent: "01" },
  singly: { name: "Singly linked list", subtitle: "One pointer. A chain of possibilities.", invariant: "head leads to the first node; tail.next is null. Nodes retain identity when their position changes.", accent: "02" },
  doubly: { name: "Doubly linked list", subtitle: "Move forward. Find your way back.", invariant: "Each next link has a matching prev link. head.prev and tail.next are null.", accent: "03" },
  circular: { name: "Circular linked list", subtitle: "The last node reconnects to the first.", invariant: "tail.next points to head, including a self-link for one node. Traversal stops after one full cycle.", accent: "04" },
  stack: { name: "Stack", subtitle: "Last in. First out.", invariant: "Only the top is accessible. Push and pop operate at the same end.", accent: "05" },
  queue: { name: "Queue", subtitle: "First in. First out.", invariant: "Enqueue at rear and dequeue at front. This model uses head/tail references, so neither operation shifts storage.", accent: "06" },
  circularQueue: { name: "Circular queue", subtitle: "Fixed space. Endless reuse.", invariant: "Physical slot = (front + logical index) % capacity. Size distinguishes full from empty; rear is the last occupied slot.", accent: "07" },
  deque: { name: "Deque", subtitle: "Two ends. Every possibility.", invariant: "A doubly linked deque supports insertion, removal, and inspection at either end in constant time.", accent: "08" },
};
const allowed: Record<Structure, Operation[]> = {
  array: ["insert", "delete", "update", "access", "search", "traverse"],
  singly: ["insert", "delete", "search", "traverse"], doubly: ["insert", "delete", "search", "traverse"], circular: ["insert", "delete", "search", "traverse"],
  stack: ["push", "pop", "peek"], queue: ["enqueue", "dequeue", "peek"], circularQueue: ["enqueue", "dequeue", "peek"],
  deque: ["pushFront", "pushBack", "popFront", "popBack", "peekFront", "peekBack"],
};
export const isLinked = (kind: Structure) => ["singly", "doubly", "circular", "queue", "deque"].includes(kind);
export function specs(kind: Structure): Spec[] {
  return allowed[kind].map(id => {
    const insert = ["insert", "push", "enqueue", "pushFront", "pushBack"].includes(id),
      remove = ["delete", "pop", "dequeue", "popFront", "popBack"].includes(id),
      indexed = ["insert", "delete", "update", "access"].includes(id),
      scan = id === "search" || id === "traverse",
      linear = scan || (indexed && (kind !== "array" || id === "insert" || id === "delete"));
    const mutation = kind === "array" ? (insert ? "shift right; slots[index] = value" : remove ? "shift left from index" : "slots[index] = value")
      : kind === "circularQueue" ? (insert ? "slots[(front + size) % capacity] = value" : "clear slots[front]; front = (front + 1) % capacity")
      : kind === "stack" ? (insert ? "top = new Node(value, top)" : "top = top.next")
      : insert ? `connect new node to neighbors${kind === "doubly" || kind === "deque" ? " in both directions" : ""}`
      : `bypass node${kind === "doubly" || kind === "deque" ? "; reconnect next and prev" : ""}`;
    const code = scan ? ["check size; start at first element", "visit current element", id === "search" ? "if current.value == target: return index" : "append current.value to output", "advance to next; stop after size elements", id === "search" ? "return -1  // not found" : "return output"]
      : ["validate bounds, capacity, and empty state", indexed ? (kind === "array" ? "locate slots[index] directly" : "walk from head to index / predecessor") : "locate the accessible end",
        insert ? "allocate value / prepare free slot" : remove ? "save removed value" : "read the selected value",
        insert || remove || id === "update" ? mutation : "return selected.value",
        insert || remove ? `update size and ${kind === "circularQueue" ? "front / rear modulo capacity" : "boundary references"}` : "return result"];
    return { id, label: ({pushFront:"Push front",pushBack:"Push back",popFront:"Pop front",popBack:"Pop back",peekFront:"Peek front",peekBack:"Peek back"} as Partial<Record<Operation,string>>)[id] ?? id[0].toUpperCase()+id.slice(1), value: insert || id === "update" || id === "search", index: indexed,
      time: linear ? "O(n)" : "O(1)", space: id === "traverse" ? "O(n) output" : "O(1)", code,
      note: linear ? "Worst case: visit or shift up to n elements. Indexed linked-list operations include the walk from head; rewiring alone is O(1)." : "Direct access or an end reference avoids a traversal. This describes the data structure operation, excluding visualization snapshots." };
  });
}
export function createModel(kind: Structure, values: number[], capacity = 8): Model {
  if (!structureIds.includes(kind) || !Number.isInteger(capacity) || capacity < 1 || capacity > 12 || values.length > capacity || values.some(v => !Number.isInteger(v) || Math.abs(v) > 999)) throw new Error("Use up to capacity integers from -999 to 999; capacity must be 1–12.");
  return { kind, items: values.map((value,id) => ({id,value})), capacity, front: 0, nextId: values.length };
}
export function parseValues(text: string): number[] {
  if (!text.trim()) return [];
  const tokens = text.split(",").map(t=>t.trim());
  if (tokens.some(t=>!/^[-+]?\d+$/.test(t))) throw new Error("Enter comma-separated whole numbers, or leave empty for an empty structure.");
  return tokens.map(Number);
}
export function ready(model: Model): LabFrame[] { return [{ model: structuredClone(model), active: [], line: -1, message: "Choose an operation. Explore each change, one step at a time.", reads: 0, writes: 0, links: 0, status: "done" }]; }
export function execute(source: Model, operation: Operation, value = 0, index = 0): LabFrame[] {
  if (!allowed[source.kind].includes(operation)) throw new Error("Operation is not available for this structure.");
  const spec = specs(source.kind).find(s=>s.id===operation)!, model = structuredClone(source), frames: LabFrame[] = [];
  let reads = 0, writes = 0, links = 0;
  const emit = (message: string, line: number, active: number[] = [], extra: Partial<LabFrame> = {}) => frames.push({ model: structuredClone(model), active: [...active], line, message, reads, writes, links, status:"working", ...extra });
  const reject = (message: string) => { emit(message,0,[],{status:"error"}); return frames; };
  const n=model.items.length, insert=["insert","push","enqueue","pushFront","pushBack"].includes(operation), remove=["delete","pop","dequeue","popFront","popBack"].includes(operation);
  emit(`Prepare ${spec.label.toLowerCase()} on ${structures[model.kind].name.toLowerCase()}.`,0);
  if (spec.value && (!Number.isInteger(value) || Math.abs(value)>999)) return reject("Value must be a whole number from -999 to 999.");
  if (insert && n===model.capacity) return reject("Overflow: capacity reached. Remove an element or reset with a larger capacity.");
  if (spec.index && (!Number.isInteger(index) || index<0 || index>(insert?n:n-1))) return reject(`Index out of bounds: expected 0–${insert?n:Math.max(0,n-1)}${n===0&&!insert?" (structure is empty)":""}.`);
  if (!insert && n===0 && operation!=="traverse" && operation!=="search") return reject("Underflow: the structure is empty.");
  if (operation==="search" || operation==="traverse") {
    for (let i=0;i<n;i++) {
      reads++; emit(`Visit index ${i}: value ${model.items[i].value}.`,1,[model.items[i].id]);
      if (operation==="search" && model.items[i].value===value) { emit(`Found ${value} at index ${i}. First matching element returned.`,2,[model.items[i].id],{status:"done",result:i}); return frames; }
      emit(operation==="search"?`${model.items[i].value} does not match ${value}.`:`Output so far: ${model.items.slice(0,i+1).map(x=>x.value).join(", ")}.`,2,[model.items[i].id]);
      emit(model.kind==="circular" && i===n-1 ? "The next pointer returns to head. Stop after one cycle." : "Advance to the next element.",3,[model.items[i].id]);
    }
    emit(operation==="search"?`${value} was not found. Return -1.`:`Traversal complete: ${model.items.map(x=>x.value).join(", ") || "empty"}.`,4,[],{status:"done",...(operation==="search"?{result:-1}:{})}); return frames;
  }
  const at=spec.index?index: ["push","pop","peek","enqueue","pushBack","popBack","peekBack"].includes(operation) && model.kind!=="queue" && model.kind!=="circularQueue" ? (insert?n:n-1) : operation==="enqueue"?n:0;
  // Lists must walk from head to the target's predecessor; arrays and end-based structures use direct references.
  if (spec.index && isLinked(model.kind)) {
    const last=insert||remove?Math.max(0,at-1):at;
    for(let i=0;i<=last && i<n;i++){reads++;emit(`Follow next from head: visit node ${i} (${model.items[i].value}).`,1,[model.items[i].id]);}
  } else emit(`Locate ${spec.index?`index ${at}`:model.kind==="stack"?"top":at===0?"front":"rear"}${model.kind==="circularQueue"?` at physical slot ${(model.front+(insert?n:0))%model.capacity}`:""}.`,1,model.items[at]?[model.items[at].id]:[]);
  if (insert) {
    const item={id:model.nextId++,value};
    const slots: Record<number,number>={};
    emit(`Prepare new value ${value}${isLinked(model.kind)?` in node #${item.id}`:" in a free slot"}.`,2,[],{floating:item});
    if(model.kind==="array") for(let i=n-1;i>=at;i--){reads++;writes++;slots[model.items[i].id]=i+1;emit(`Shift ${model.items[i].value} from index ${i} to ${i+1}.`,3,[model.items[i].id],{floating:item,slots:{...slots}});}
    model.items.splice(at,0,item);writes++;
    if(isLinked(model.kind)) links=changedPointers(source,model);
    emit(`Insert ${value} at index ${at}${model.kind==="circular"?"; tail.next reconnects to head":""}.`,3,[item.id]);
    emit(`Insertion complete. Size ${n} → ${n+1}.`,4,[item.id],{status:"done"});
  } else if(remove) {
    const item=model.items[at]; reads++;emit(`Save ${item.value} before removing node / slot ${at}.`,2,[item.id]);
    const slots: Record<number,number>={};
    if(model.kind==="array") for(let i=at+1;i<n;i++){reads++;writes++;slots[model.items[i].id]=i-1;emit(`Shift ${model.items[i].value} from index ${i} to ${i-1}.`,3,[model.items[i].id],{floating:item,detached:item.id,slots:{...slots}});}
    model.items.splice(at,1);writes++;
    if(model.kind==="circularQueue") model.front=(model.front+1)%model.capacity;
    if(isLinked(model.kind)) links=changedPointers(source,model);
    emit(`Remove ${item.value}${model.kind==="circularQueue"?`; front wraps to slot ${model.front}`:isLinked(model.kind)?"; reconnect neighboring pointers":""}.`,3,[],{floating:item});
    emit(`Return ${item.value}. Size ${n} → ${n-1}.`,4,[],{status:"done",result:item.value});
  } else if(operation==="update") {
    reads++;emit(`Read ${model.items[at].value} at index ${at}.`,2,[model.items[at].id]); model.items[at].value=value; writes++;
    emit(`Write ${value} to index ${at}. Identity and size stay unchanged.`,3,[model.items[at].id]);emit("Update complete.",4,[model.items[at].id],{status:"done"});
  } else {
    const item=model.items[at];reads++;emit(`Read ${item.value} without changing the structure.`,2,[item.id]);emit(`Return ${item.value}.`,3,[item.id],{status:"done",result:item.value});
  }
  return frames;
}

/** Changed live next/prev fields and head/tail references; freed fields need no assignment. */
function changedPointers(before: Model, after: Model) {
  const fields=(m:Model)=>{
    const map=new Map<string,number|null>([["head",m.items[0]?.id??null],["tail",m.items.at(-1)?.id??null]]);
    m.items.forEach((x,i)=>{map.set(`${x.id}.next`,m.items[i+1]?.id??(m.kind==="circular"?m.items[0]?.id??null:null));if(m.kind==="doubly"||m.kind==="deque")map.set(`${x.id}.prev`,m.items[i-1]?.id??null);});return map;
  };
  const old=fields(before);return [...fields(after)].filter(([key,value])=>(old.get(key)??null)!==value).length;
}
