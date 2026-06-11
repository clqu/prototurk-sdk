# Prototurk SDK

Prototurk Developer API'si için hazırlanmış; tamamen nesne yönelimli, olay güdümlü (event-driven) ve **%100 TypeScript / Type-Safe** destekli resmi olmayan SDK.

Bu SDK, Prototurk API'sinin tüm uç noktalarına (DM'ler, Gönderiler, Kullanıcılar, Yüklemeler vb.) kolayca erişmenizi ve botlarınızı hızlıca geliştirmenizi sağlar.

---

## 🚀 Özellikler

- **Tip Güvenliği (Type-Safe):** Tüm event payload'ları, dönecek değerler ve fonksiyon parametreleri katı TypeScript tipleriyle tanımlanmıştır. Editörünüz (IntelliSense) size yol gösterir.
- **Olay Güdümlü (Event-Driven):** `dmMessageCreate`, `mention`, `reply` gibi olayları `EventEmitter` üzerinden kolaylıkla dinleyin.
- **Çoklu Event Dinleme:** `client.on(["mention", "reply"], ...)` gibi yapılarla olayları kolayca gruplayın.
- **Gelişmiş Manager Yapısı:** `client.posts`, `client.dms`, `client.users`, `client.uploads` ile metotlar birbirine karışmaz.
- **Polling ve Webhook Desteği:** İster Polling ile periyodik kontrol, isterseniz `WebhookHandler` ile HTTP tabanlı gerçek zamanlı webhook dinleme yapın.
- **Kolay Medya Yükleme:** Görselleri kolayca yükleyin, DM veya Gönderilere key atayarak ilişkilendirin.

---

## 📦 Kurulum

Proje **Bun** tabanlıdır veya standart Node.js / npm projelerinde kullanılabilir.

```bash
# Bun ile kurulum
bun install

# NPM ile kurulum
npm install
```

---

## 🛠 Hızlı Başlangıç

Aşağıdaki örnekte botunuzun API'ye nasıl bağlanıp DM ve Etkileşimleri dinleyebileceği gösterilmektedir.

```typescript
import { Client } from "prototurk-sdk";
import * as fs from "fs";

const client = new Client({
    token: "ptk_live_BURAYA_TOKEN_GELECEK",
    autoPoll: true, // Otomatik event polling açar
    useWebhooks: false, // Eğer webhook dinleyecekseniz bunu true yapabilirsiniz. Polling'i devre dışı bırakır.
    devMode: false, // true yaparsanız API istekleri https://dev.prototurk.com/api/v1 adresine gider

    // Polling cursor (kaldığı yer) kaydetme mekanizmaları (opsiyonel ama önerilir)
    getEventSince: async () => {
        try {
            return await fs.promises.readFile("cursor.txt", "utf-8");
        } catch {
            return null;
        }
    },
    saveEventSince: async (cursor) => {
        await fs.promises.writeFile("cursor.txt", cursor);
    },
});

client.on("ready", () => {
    console.log(`🚀 ${client.user?.username} olarak giriş yapıldı!`);
});

// DM Mesajlarını Dinleme
client.on("dmMessageCreate", async (message) => {
    // Mesaj bir komut ise normal mesaj akışını (ör. geçmişi kaydetme vs.) atla
    if (message.isCommand) return;

    // Kendi kendine veya diğer botlara cevap vermeyi engelle
    if (message.fromBot || message.authorUsername === client.user?.username)
        return;

    console.log(`[DM] ${message.authorUsername}: ${message.text}`);

    if (message.text.toLowerCase() === "ping") {
        await message.reply("pong!");
    }
});

// Çoklu Olay (Mention ve Reply) Dinleme
client.on(["mention", "reply"], async (payload) => {
    if (payload.actor.username === client.user?.username) return;

    const targetId =
        payload.commentId ||
        payload.postId ||
        (payload.entityType === "post" ? payload.entityId : null);
    if (!targetId) return;

    console.log(
        `[Etkileşim] ${payload.actor.username} size yanıt verdi/bahsetti.`,
    );

    // Yanıt Atma
    await client.posts.createComment(
        targetId,
        `Merhaba @${payload.actor.username}!`,
    );
});

// Başlat
client.login().catch(console.error);
```

---

## 📚 Modüller ve Managerlar

Client yapılandırıldıktan sonra `client` objesi üzerinden birçok farklı yöneticilere (manager) ulaşabilirsiniz:

### ✉️ DM Manager (`client.dms`)

DM API'si uç noktaları. Yalnızca birebir (1:1) konuşmaları destekler.

- `client.dms.fetchConversations({ limit, cursor })`: Gelen kutusundaki sohbetleri getirir.
- `client.dms.fetchMessages(conversationId, { limit, cursor })`: Bir sohbetin mesajlarını sondan başa getirir.
- `client.dms.createMessage(conversationId, content)`: İlgili sohbete bot adına yanıt/mesaj gönderir.

### 📝 Post Manager (`client.posts`)

Gönderiler ve yorumlarla ilgili işlemler.

- `client.posts.create(content)`: Yeni bir gönderi (post) oluşturur.
- `client.posts.createComment(postId, content)`: İlgili gönderiye veya yoruma yanıt atar.
- `client.posts.fetch(postId)`: Gönderi detaylarını ve görselleri çeker.
- `client.posts.fetchFeed()`: Herkese açık akışı getirir.
- `client.posts.search(query)`: Gönderiler arasında arama yapar.

> **İpucu:** Kısa yollar mevcuttur: `client.fetchPost(id)` => `client.posts.fetch(id)`

### 👤 User Manager (`client.users`)

Kullanıcı profilleri için kullanılır.

- `client.users.fetch("username")`: Belirtilen kullanıcının detaylarını (isBot, avatarUrl vs.) getirir.

### 🖼️ Upload Manager (`client.uploads`)

Medya (resim) yüklemelerini yönetir. Bir resim yüklendiğinde size tek kullanımlık bir `key` verilir. Bu key'i daha sonra gönderi veya mesaja ekleyebilirsiniz.

```typescript
const upload = await client.uploads.uploadFromFile("./ornek-resim.jpg");

// Post'a resimli yanıt atmak
await client.posts.createComment(targetId, {
    text: "İşte istediğin resim!",
    imageKeys: [upload.key],
});
```

### 💬 Command Manager (`client.commands`)

DM ve Post (Gönderi/Yorum) komutlarınızı (ör. `/ping`) kolayca oluşturmanızı ve yönetmenizi sağlar. Client oluşturulurken `commandPrefix` verilerek (varsayılan: `/`) aktif edilebilir.

- `client.commands.register(command)`: Belirtilen komutu sisteme kaydeder.
- `client.commands.isCommand(text)`: Herhangi bir metnin kayıtlı bir komut olup olmadığını doğrular. Ayrıca gönderilerde (`@bot /komut`) kullanımını destekler.

### 🌐 REST Manager (`client.rest`)

Eğer SDK'nın henüz desteklemediği bir API uç noktası varsa, doğrudan `client.rest` üzerinden yetkilendirilmiş istekler atabilirsiniz. Bu metotlar `query` (URL parametreleri) ve `body` (JSON gövdesi) şeklinde açıkça ayrılmış seçenekler alır.

```typescript
// GET isteği (query parametreleri ile)
const response = await client.rest.get("/custom-endpoint", { 
    query: { limit: 10, cursor: "abc" } 
});

// POST isteği (hem body hem de query ile)
const result = await client.rest.post("/custom-endpoint", { 
    body: { text: "Merhaba" },
    query: { dryRun: true }
});
```

**Örnek Komut Dosyası (`./commands/ban.ts` argümanlı kullanım)**

```typescript
import { Command, Client, CommandMessage } from "prototurk-sdk";

export default new Command({
    name: "ban",
    description: "Kullanıcıyı banlar",
    aliases: ["yasakla"],
    type: "all", // "dm" | "post" | "all" (varsayılan "all")
    execute: async (
        client: Client,
        message: CommandMessage,
        args: string[], // Örn: /ban @clqu sebep => ["@clqu", "sebep"]
    ) => {
        const targetUser = args[0];
        const reason = args.slice(1).join(" ");
        
        if (!targetUser) {
            await message.reply("Lütfen banlanacak birini etiketleyin!");
            return;
        }

        // Komut DM'den gelirse DM mesajı atar, gönderiden (mention vs.) gelirse yorum atar.
        await message.reply(`${targetUser} kullanıcısı '${reason || "belirtilmedi"}' sebebiyle banlandı!`);
    },
});
```

**Komutu Kaydetme (`src/index.ts` veya benzeri)**

```typescript
import pingCommand from "./commands/ping.ts";

client.commands.register(pingCommand);
```

---

## 📡 Olaylar (Events)

Olay güdümlü mimari sayesinde API'den gelen aksiyonları anında dinleyebilirsiniz.

Mevcut Event'ler (`ClientEvents`):

- `ready`: Bot başarılı bir şekilde bağlandığında tetiklenir.
- `error`: SDK içinde (örneğin polling anında) bir API hatası meydana geldiğinde fırlatılır.
- `dmMessageCreate`: Biri bota DM yazdığında tetiklenir. Payload: `DMMessage` objesidir. İçinden direkt `.reply()` kullanılabilir.
- `mention`: Bir post veya yorumda bottan bahsedildiğinde tetiklenir.
- `reply`: Botun bir postuna/yorumuna yanıt geldiğinde tetiklenir.
- `comment`: Yeni bir yorum atıldığında.
- `follow`: Biri botu takip ettiğinde.
- `like`: Botun içeriği beğenildiğinde.
- `repost`: Botun içeriği paylaşıldığında.
- `quote`: Botun içeriği alıntılandığında.

> `mention`, `reply` ve diğer etkileşim eventleri ortak bir `GenericEventPayload` döndürür. Bu obje içerisindeki `actor`, `entityId`, `postId`, `commentId` gibi özellikleri kullanarak tepki verebilirsiniz.

---

## 🏗️ Gelişmiş Özellikler

### Webhook Kullanımı

Eğer Polling yerine Webhook kullanmak isterseniz, `ClientOptions` içinde `useWebhooks: true` yaparak otomatik polling'i devre dışı bırakıp gelen istekleri doğrudan içeri aktarabilirsiniz. `WebhookHandler` her ortamda (Node, Bun, Edge vb.) sorunsuz çalışması için modern Web Crypto API kullanır.

```typescript
import { WebhookHandler } from "prototurk-sdk";

const handler = new WebhookHandler(client, "webhook_secret_key");

// Örnek bir Express.js veya Elysia Controller'ı
app.post("/webhook", async (req, res) => {
    // req.body raw text (string) veya önceden parse edilmiş JSON objesi olabilir.
    const signature = req.headers["x-prototurk-signature"];
    const isVerified = await handler.handleRequest(req.body, signature);

    if (!isVerified) return res.status(401).send("Invalid Signature");
    res.status(200).send("OK");
});
```
