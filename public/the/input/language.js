// Small, offline recognizers. They inspect the draft, never rewrite or execute it.
(function (root) {
  'use strict'
  const pairs = { '(': ')', '[': ']', '{': '}' }
  const symbols = /[()\[\]{}]/
  const wordNumbers = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ')
  const normal = text => text.replace(/(\d)\s+[xX]\s+(?=\d)/g,'$1*')
    .replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/−/g, '-')
    .replace(/²/g, '^2').replace(/³/g, '^3').replace(/\*\*/g, '^')
  const number = /^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?$/
  const fns = ['sin','cos','tan','sqrt','abs','log','ln']
  const mathPattern = /\d+(?:\.\d*)?(?:[eE][-+]?\d+)?|\.\d+(?:[eE][-+]?\d+)?|[a-zA-Z]+|[^\s]/gu
  const cljPattern = /;.*|"(?:\\.|[^"\\])*"?|#\{|\s+|[()\[\]{},]|[^\s()\[\]{}",;]+/gu

  function detect(s) {
    const t = s.trim()
    if (!t) return 'text'
    // Recognize a form as soon as its head is clear. (-4) is ordinary math.
    const head = t.match(/^['\x60]?\(\s*([^\s()\[\]{}]+)/)?.[1]
    if (head && /^(?:[+*/-]|defn-?|def|fn|let|loop|recur|ns|require|map|mapv|filter|reduce|range|inc|dec|println|str|when|cond|assoc|conj|->>?|for|doseq|partial|apply|count|if|do)$/.test(head)) return 'clj'
    if (/^(?:\([a-zA-Z_?!][\w./?!*-]*\s+(?=[\d"(:#\[{])|#[({]|[{\[]\s*:|\[\s*-?\d+\s+-?\d)/.test(t)) return 'clj'
    const math = normal(t)
    const words = math.match(/[a-zA-Z]+/g) || []
    const notation = words.every(w => w.length === 1 || w === 'pi' || fns.includes(w))
    if (notation && /^[\d\s().+\-*/^=<>π√∞∫∑±≤≥≠%∂∇!a-zA-Zα-ωΑ-Ω]+$/u.test(math) &&
        (/[+*/^=<>√π∞∫∑±≤≥≠%∂∇]/u.test(math) || /\d\s*-\s*[\d(]|[a-z]\s*-\s*\d|^-?\d+(?:\.\d+)?$/.test(math) || fns.some(f=>math.startsWith(f+'(')))) return 'math'
    if (/\b(?:the|a|and|or|is|are|can|could|how|what|why|who|where|when|which|please|will|would|i|we|to|me|your|this|that|my|these|with|of|for|in|from|you|show|make|find|add|times|plus|minus|hello|hi|english|play|pause|look|mark|rewind|compare|undo|let)\b/i.test(t)) return 'en'
    return 'text'
  }

  function arithmetic(op,a,b) {
    switch (op) {
      case '+': return a+b
      case '-': return a-b
      case '*': return a*b
      case '/': return a/b
      case '^': return a**b
      default: return NaN
    }
  }

  // Pratt parser for local numeric previews. No identifiers, calls to user code or assignments.
  function calculate(s) {
    const parts = normal(s).match(mathPattern) || []
    if (parts.length > 200) return
    let i = 0
    function expr(min) {
      const t = parts[i++]
      let a
      if (t==='(') {
        a=expr(0)
        if (parts[i++]!==')') return NaN
      } else if (t==='-' || t==='+') a=(t==='-'?-1:1)*expr(3)
      else if (t==='π' || t==='pi') a=Math.PI
      else if (t==='√') a=Math.sqrt(expr(3))
      else if (fns.includes(t) && parts[i]==='(') {
        const fn = t==='ln' ? Math.log : t==='log' ? Math.log10 : Math[t]
        i++
        a=fn(expr(0))
        if (parts[i++]!==')') return NaN
      } else if (number.test(t)) a=Number(t)
      else return NaN
      while (i<parts.length) {
        const op=parts[i]
        const bp=op==='+'||op==='-'?1:op==='*'||op==='/'?2:op==='^'?4:-1
        if (bp<min) break
        i++
        a=arithmetic(op,a,expr(bp+(op==='^'?0:1)))
        if (!Number.isFinite(a)) return NaN
      }
      return a
    }
    const n=expr(0)
    if (i===parts.length && Number.isFinite(n)) return n
  }

  function english(s) {
    const q=s.toLowerCase().trim().replace(/^(?:what is|what['’]s|calculate|how much is)\s+/, '').replace(/[?!.]$/, '')
    const ops={'times':'*','multiplied by':'*','plus':'+','minus':'-','divided by':'/'}
    const normalized=q.replace(/\b(multiplied by|divided by|times|minus|plus|[a-z]+)\b/g,w=>{
      const index=wordNumbers.indexOf(w)
      return index>=0 ? String(index) : Object.hasOwn(ops,w)?ops[w]:w
    })
    if (/\d\s*[+×*÷/\-−^]\s*[\d(]/.test(normalized) && /^[\d\s.,+×*÷/\-^−()]+$/.test(normalized)) return calculate(normalized)
  }

  // Only arithmetic lists of literal numbers are previewed. Everything else stays text.
  function prefix(s) {
    const parts=(s.match(cljPattern)||[]).filter(t=>!/^(\s|,)/.test(t))
    if (parts.length>200) return
    let i=0
    function read() {
      const token=parts[i++]
      if (token!=='(') return /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(token)?Number(token):NaN
      const op=parts[i++]
      if (!/^[+*/-]$/.test(op)) return NaN
      const nums=[]
      while (i<parts.length && parts[i]!==')') {
        const n=read()
        if (!Number.isFinite(n)) return NaN
        nums.push(n)
      }
      if (parts[i++]!==')' || !nums.length) return NaN
      if (nums.length===1 && op==='-') return -nums[0]
      if (nums.length===1 && op==='/') return 1/nums[0]
      return nums.reduce((a,b)=>arithmetic(op,a,b))
    }
    const n=read()
    if (i===parts.length && Number.isFinite(n)) return n
  }
  function inspect(s, preference='auto') {
    const mode=preference==='auto'?detect(s):preference
    const tokens=[]
    let result, hint='', error=false
    const t=s.trim()
    if (!t) return {mode,tokens,hint,result,error}
    if (mode==='clj' || mode==='math') {
      const stack=[]
      let head=false, count=0, bad=false, quote=false
      const re = mode==='clj'?cljPattern:mathPattern
      for (const m of s.matchAll(re)) {
        const raw=m[0], part=raw==='#{'?'{':raw
        if (/^\s|^,$/.test(raw)) continue
        let color=''
        if (symbols.test(part[0])) {
          if (pairs[part]) {
            color='depth'+stack.length%3
            stack.push(pairs[part])
          } else if (part===stack[stack.length-1]) {
            stack.pop(); count++; color='depth'+stack.length%3
          } else {bad=true; color='bad'}
        } else if (raw.startsWith('"')) {
          color='string'
          quote=!/^"(?:\\.|[^"\\])*"$/.test(raw)
        } else if (raw.startsWith(';')) color='note'
        else if (mode==='clj' && head) color='fn'
        else if (mode==='math' && /[+×*÷/−=^√\-<>]/.test(raw)) color='op'
        else if (raw.startsWith(':')) color='keyword'
        else if (number.test(raw.replace(/^[+-]/,''))) color='num'
        else if (mode==='math') color='variable'
        head = raw==='('
        if(color) tokens.push({start:m.index,end:m.index+raw.length,color})
      }
      error=bad
      if(bad) hint='Check brackets'
      else if(quote) hint='Close the string'
      else if(stack.length) hint='Close with '+stack.slice(-6).reverse().join('')
      else {
        if(mode==='clj') {
          result=prefix(t)
          hint=count?'Balanced':'Clojure form'
        } else {
          if(!number.test(t)) result=calculate(t.replace(/\s*=$/,''))
          hint=t.includes('=')?'Equation':'Expression'
        }
      }
    } else {
      if(mode==='en') result=english(t)
      const n=t.split(/\s+/).length
      hint=n+' word'+(n===1?'':'s')
    }
    if (typeof result==='number' && Number.isFinite(result)) {
      result=String(Number(result.toPrecision(12)))
    } else result=undefined
    return {mode,tokens,hint,result,error}
  }
  const api={detect,inspect}
  if (typeof module!=='undefined' && module.exports) module.exports=api
  else root.THELanguage=api
})(globalThis)

