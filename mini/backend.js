const {tool, input, read} = api;
if (tool === 'detail') {
  if (!/^[0-9a-f]{32}$/.test(input.record)) throw Error();
  const task = await read('detail', {record:input.record});
  if (task.id !== input.record || !Array.isArray(task.history)) throw Error();
  const history = task.history.map(({kind,body,happened}) => ({kind,body,happened}));
  return {title:task.title, details:task.details, history, more:task.more};
}
if (tool !== 'board') throw Error();
const {items, states, priorities, more} = await read('records', {});
if (!Array.isArray(items) || items.length > 30) throw Error();
const order = ['todo', 'doing', 'waiting', 'blocked', 'review', 'done', 'cancelled'];
const rank = key => order.includes(key) ? order.indexOf(key) : order.length;
const columns = Object.entries(states).sort(([a],[b]) => rank(a)-rank(b)).map(([id, state]) => ({
  id, label:state.label, closed:state.closed,
  tasks:items.filter(x=>x.state===id).map(x=>({
    id:x.id, title:x.title, due:x.due, priority:x.priority, label:priorities[x.priority]
  }))
}));
if (columns.flatMap(c=>c.tasks).length !== items.length) throw Error();
return {columns, more};
