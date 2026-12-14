// 海边漂流瓶：点一下海面上的瓶子，捞出一张站长写给访客的小纸条。
function useDriftBottle() {
  const { ref } = Vue
  // 纸条内容可以随意增删，条数不限。
  const notes = [
    '你好呀，陌生人。谢谢你在这片海边停留了一会儿。',
    '今天也辛苦了。让海风吹一吹，烦恼会轻一点。',
    '愿你走过的每一段夜路，都有一座灯塔替你亮着。',
    '慢一点也没关系，潮水也是一阵一阵来的。',
    '星星不会因为没人看就不亮，你也一样。',
    '把不开心的事写在沙滩上吧，浪一来就带走了。',
    '下次来大连的话，记得去海边看一次日落。',
    '有些话不必马上说出口，可以先装进瓶子里。',
    '愿你夜夜好梦，梦里有萤火虫，也有满天星。',
    '你捞到的这一个，是专门留给你的。',
    '如果累了，就停下来听一首歌，再继续出发。',
    '海一直在这里，欢迎你常回来看看。',
  ]
  const dialog = ref(null), text = ref('')
  // 洗牌后依次取出：读完一轮才会重复，也不会连着捞到同一张。
  let bag = [], last = -1
  function fish() {
    if (!bag.length) {
      bag = notes.map((_, i) => i)
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1)), t = bag[i]
        bag[i] = bag[j]
        bag[j] = t
      }
      if (bag.at(-1) === last) bag.unshift(bag.pop())
    }
    last = bag.pop()
    text.value = notes[last]
  }
  function open() {
    fish()
    dialog.value.showModal()
  }
  function close() { dialog.value?.close() }
  return Vue.reactive({ dialog, text, fish, open, close })
}
