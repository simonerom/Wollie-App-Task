const {tool, input, read} = api;
if (!/^(0|[1-9]\d{0,6})$/.test(input.offset)) throw Error('Invalid page');
const offset = Number(input.offset);
if (offset > 1000000) throw Error('Invalid page');
if (tool === 'detail') {
  if (!/^[a-f0-9]{32}$/.test(input.record)) throw Error('Invalid task');
  const item = await read('detail', {record: input.record, offset});
  if (item.id !== input.record || !Array.isArray(item.history) || item.history.length > 20 ||
      !Number.isSafeInteger(item.revision) || !Array.isArray(item.next)) throw Error('Invalid detail');
  return item;
}

if (tool !== 'board' || !input.query.startsWith('?') || [...input.query].length > 101) {
  throw Error('Invalid search');
}
const options = {offset, query: input.query.slice(1)};
if (input.state === 'open') options.open_only = true;
else if (input.state !== 'all') options.state = input.state;
const {items, more, states} = await read('records', options);
if (!Array.isArray(items) || items.length > 30 || typeof more !== 'boolean') throw Error('Invalid list');
return {more, items: items.map(item => {
  const next = states[item.state]?.next;
  if (!Array.isArray(next) || !Number.isSafeInteger(item.revision) || item.revision < 1) {
    throw Error('Invalid task');
  }
  return {...item, next};
})};
