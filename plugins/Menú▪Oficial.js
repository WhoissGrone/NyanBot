import { promises } from 'fs'
import { join } from 'path'
import fetch from 'node-fetch'
import { xpRange } from '../lib/levelling.js'

let handler = async (m, { conn, usedPrefix: _p, __dirname }) => {
let prem = global.prems.includes(m.sender.split`@`[0])
let tags = {
  'main': 'Menús📒',
  'info': 'Información👨‍💻',
  'search': 'Busquedas🔎',
  'game': 'Juegos🕹️',
  'xp': 'Nivel Y Economía⚖️',
  'rpg': 'RPG⚔',
  'rg': 'Registro🗃️',
  'sticker': 'Sticker🏞️',
  'frases': 'Frases🥀',
   'img': 'Imágenes🪴',
  'group': 'Grupo👻',
  'logo': 'Maker Y Logos📝',
  'nable': 'Des/Activar opciones⚙️', 
  'premium': 'Premium🪪',
  'nime': 'Anime㊗',
  'downloader': 'Descargas📥',
  'tools': 'Herramientas🧰',
  'fun': 'Diversión🎭',
  'database': 'Base de Datos🗄️',
  'nsfw': 'Nsfw🔞', 
  'owner': 'Creador📌', 
  'advanced': 'Avanzado🖥️',
  'audio': 'Efecto de Audios🔊', 
}
const defaultMenu = {
  before: `
*┏━「💜⸽⃕EgoístaBot-MD👑⃨፝⃕✰」━⊜*
┃⋄ 🕒 *Hora*: %time
┃⋄ 🗓 *Fecha*: %date
┃⋄ 📅 *Día*: %week
┗━━◘

┏━━⊜ *_INFO USER_* ━⊜
┃⋄ 📇 *Nombre*:  %taguser
┃⋄ 🍪 *Galletas*: %cookie
┃⋄ 📊 *Nivel*: %level (%exp / %maxexp) 
┃⋄ ✨ *Exp*: %totalexp
┃⋄ 📍 *Rol*: %role
┃⋄ 🪪 *Premium*: ${prem ? '✅' : '❌'}
┗━━◘

┏━━⊜ *_INFO BOT_* ━⊜
┃⋄ 👤 *Owner*: Egoísta 👑
┃⋄ 💻 *Versión*: %version
┃⋄ 📊 *Usuarios*: %totalreg
┃⋄ 🗃️ *Lib*: Baileys-MD
┃⋄ 🧪 *Modo:* ${global.opts['self'] ? 'Privado': 'Público'}
┃⋄ 📈 *Tiempo Activo*: %uptime
┗━━◘
%readmore
┏━━━━━━━━━━━━━━┓
┃⋄ *_Características del Menú_*
┃
┃ •🪪 = *_Premium_*
┃ •🍪 = *_Galletas_*
┗━━━━━━━━━━━━━━┛\n
  ≡ \`\`\`LISTA DE MENUS\`\`\`
`.trimStart(),
  header: '*┏━⊜「 %category 」*',
  body: '*┃›* %cmd %islimit %isPremium',
  footer: '*┗━⬣*\n',
  after: '',
}

  try {
    let _package = JSON.parse(await promises.readFile(join(__dirname, '../package.json')).catch(_ => ({}))) || {}
    let { exp, cookie, level, role } = global.db.data.users[m.sender]
    let { min, xp, max } = xpRange(level, global.multiplier)
    let name
    try { name = await conn.getName(m.sender) } catch { name = m.sender.split('@')[0] }
    if (!name || typeof name !== 'string') name = m.sender.split('@')[0]
    let d = new Date(new Date + 3600000)
    let locale = 'es'
    let weton = ['Pahing', 'Pon', 'Wage', 'Kliwon', 'Legi'][Math.floor(d / 84600000) % 5]
    let week = d.toLocaleDateString(locale, { weekday: 'long' })
    let date = d.toLocaleDateString(locale, {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
    let dateIslamic = Intl.DateTimeFormat(locale + '-TN-u-ca-islamic', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(d)
    let time = d.toLocaleTimeString(locale, {
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
      hour12: true
    })
    let _uptime = process.uptime() * 1000
    let _muptime
    if (process.send) {
      process.send('uptime')
      _muptime = await new Promise(resolve => {
        process.send('uptime')
        process.once('message', resolve)
        setTimeout(resolve, 1000)
      }) * 1000
    }
    let muptime = clockString(_muptime)
    let uptime = clockString(_uptime)
    let totalreg = Object.keys(global.db.data.users).length
    let rtotalreg = Object.values(global.db.data.users).filter(user => user.registered == true).length
     let help = Object.values(global.plugins).filter(plugin => !plugin.disabled).map(plugin => {
      return {
        help: Array.isArray(plugin.help) ? plugin.help : [plugin.help],
        tags: Array.isArray(plugin.tags) ? plugin.tags : [plugin.tags],
        prefix: 'customPrefix' in plugin,
        cookie: plugin.cookie,
        premium: plugin.premium,
        enabled: !plugin.disabled,
      }
    })
    for (let plugin of help)
      if (plugin && 'tags' in plugin)
        for (let tag of plugin.tags)
          if (!(tag in tags) && tag) tags[tag] = tag
    conn.menu = conn.menu ? conn.menu : {}
    let before = conn.menu.before || defaultMenu.before
    let header = conn.menu.header || defaultMenu.header
    let body = conn.menu.body || defaultMenu.body
    let footer = conn.menu.footer || defaultMenu.footer
    let after = conn.menu.after || (conn.user.jid == global.conn.user.jid ? '' : `Powered by https://wa.me/${global.conn.user.jid.split`@`[0]}`) + defaultMenu.after
    let _text = [
      before,
      ...Object.keys(tags).map(tag => {
        return header.replace(/%category/g, tags[tag]) + '\n' + [
          ...help.filter(menu => menu.tags && menu.tags.includes(tag) && menu.help).map(menu => {
            return menu.help.map(help => {
              return body.replace(/%cmd/g, menu.prefix ? help : '%p' + help)
                .replace(/%islimit/g, menu.cookie ? '◜🍪◞' : '')
                .replace(/%isPremium/g, menu.premium ? '◜🪪◞' : '')
                .trim()
            }).join('\n')
          }),
          footer
        ].join('\n')
      }),
      after
    ].join('\n')
    let text = typeof conn.menu == 'string' ? conn.menu : typeof conn.menu == 'object' ? _text : ''
    let meName = 'Egoísta Bot 👑'
    try { meName = conn.getName(conn.user.jid) || meName } catch {}
    let replace = {
      '%': '%',
      p: _p, uptime, muptime,
      taguser: '@' + m.sender.split("@s.whatsapp.net")[0],
      wasp: '@0',
      me: meName,
      npmname: _package.name,
      version: _package.version,
      npmdesc: _package.description,
      npmmain: _package.main,
      author: _package.author?.name || 'Egoísta 👑',
      license: _package.license,
      exp: exp - min,
      maxexp: xp,
      totalexp: exp,
      xp4levelup: max - exp,
      github: _package.homepage ? _package.homepage.url || _package.homepage : '[unknown github url]',
      greeting, level, cookie, name, weton, week, date, dateIslamic, time, totalreg, rtotalreg, role,
      readmore: readMore
    }
    text = text.replace(new RegExp(`%(${Object.keys(replace).sort((a, b) => b.length - a.length).join`|`})`, 'g'), (_, name) => '' + replace[name])
    text = String(text.trim())
    if (!text) text = '💜 Egoísta Bot 👑\nMenú no disponible, intenta de nuevo.'

    // 💜 Reacción
    try { await m.react('💜') } catch {}

    // ✅ PASO 1: Intenta mandar con miniatura morada
    // ✅ PASO 2: Si falla, manda solo texto plano
    // ✅ PASO 3: Si falla, manda con conn.reply
    let enviado = false
    try {
      let thumb = global.imgmenu
      if (!Buffer.isBuffer(thumb)) {
        try { thumb = await (await fetch('https://files.evogb.win/yoMAez.jpg')).buffer() } catch { thumb = null }
      }
      await conn.sendMessage(m.chat, {
        text: text,
        mentions: conn.parseMention(text),
        contextInfo: {
          mentionedJid: conn.parseMention(text),
          externalAdReply: {
            title: '💜 Egoísta Bot 👑',
            body: '💜 Menú Oficial - Egoísta Bot',
            thumbnailUrl: 'https://files.evogb.win/yoMAez.jpg',
            thumbnail: thumb,
            sourceUrl: 'https://chat.whatsapp.com/IVgxD0TWWuSA0lVoexudIS',
            mediaType: 1,
            renderLargerThumbnail: true
          }
        }
      }, { quoted: m })
      enviado = true
    } catch (e1) {
      console.log('[MENU] Falló con miniatura, intento texto plano:', e1.message)
    }

    if (!enviado) {
      try {
        await conn.sendMessage(m.chat, { text: text, mentions: conn.parseMention(text) }, { quoted: m })
        enviado = true
      } catch (e2) {
        console.log('[MENU] Falló texto plano:', e2.message)
      }
    }

    if (!enviado) {
      await conn.reply(m.chat, text, m, { mentions: conn.parseMention(text) })
    }

  } catch (e) {
    console.log('[MENU ERROR]', e)
    try { await conn.reply(m.chat, '💜 Egoísta Bot 👑\nHubo un error al generar el menú: ' + e.message, m) } catch {}
    throw e
  }
}

handler.help = ['menu', 'help']
handler.tags = ['main']
handler.command = ['menu', 'help', 'menú'] 
handler.register = false

export default handler

const more = String.fromCharCode(8206)
const readMore = more.repeat(4001)

function clockString(ms) {
  let h = isNaN(ms) ? '--' : Math.floor(ms / 3600000)
  let m = isNaN(ms) ? '--' : Math.floor(ms / 60000) % 60
  let s = isNaN(ms) ? '--' : Math.floor(ms / 1000) % 60
  return [h, m, s].map(v => v.toString().padStart(2, 0)).join(':')
}

  var ase = new Date();
  var hour = ase.getHours();
switch(hour){
  case 0: hour = 'una linda noche 🌙'; break;
  case 1: hour = 'una linda noche 💤'; break;
  case 2: hour = 'una linda noche 🦉'; break;
  case 3: hour = 'una linda mañana ✨'; break;
  case 4: hour = 'una linda mañana 💫'; break;
  case 5: hour = 'una linda mañana 🌅'; break;
  case 6: hour = 'una linda mañana 🌄'; break;
  case 7: hour = 'una linda mañana 🌅'; break;
  case 8: hour = 'una linda mañana 💫'; break;
  case 9: hour = 'una linda mañana ✨'; break;
  case 10: hour = 'un lindo dia 🌞'; break;
  case 11: hour = 'un lindo dia 🌨'; break;
  case 12: hour = 'un lindo dia ❄'; break;
  case 13: hour = 'un lindo dia 🌤'; break;
  case 14: hour = 'una linda tarde 🌇'; break;
  case 15: hour = 'una linda tarde 🥀'; break;
  case 16: hour = 'una linda tarde 🌹'; break;
  case 17: hour = 'una linda tarde 🌆'; break;
  case 18: hour = 'una linda noche 🌙'; break;
  case 19: hour = 'una linda noche 🌃'; break;
  case 20: hour = 'una linda noche 🌌'; break;
  case 21: hour = 'una linda noche 🌃'; break;
  case 22: hour = 'una linda noche 🌙'; break;
  case 23: hour = 'una linda noche 🌃'; break;
}
  var greeting = "Espero que tengas " + hour;