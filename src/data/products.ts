import { Series } from '../store/useStore';

export const productsData: Series[] = [
  {
    id: 's1-embroidered-dream',
    name: 'EMBROIDERED DREAM SERIES',
    description:
      'A magical collection inspired by the night sky and Malaysian folklore of wishing upon the stars. Each figure brings a unique celestial blessing.',
    price: 49.90,
    image: '/series-poster-web.webp',
    featured: true,
    galleryAppendCharacters: false,
    galleryStrip: [
      { image: '/gallery-poster.webp', text: 'KNOCK KNOCK' },
      { image: '/gallery-poster2.webp', text: 'KNOCK KNOCK' },
      { image: '/gallery-poster3.webp', text: 'KNOCK KNOCK' },
      { image: '/gallery-poster4.webp', text: 'KNOCK KNOCK' },
      { image: '/gallery-poster5.webp', text: 'KNOCK KNOCK' },
      { image: '/gallery-poster6.webp', text: 'KNOCK KNOCK' },
      { image: '/gallery-poster7.webp', text: 'KNOCK KNOCK' },
      { image: '/gallery-poster8.webp', text: 'KNOCK KNOCK' },
    ],
    characters: [
      {
        id: 'c1-luna',
        name: 'Peony',
        seriesId: 's1-embroidered-dream',
        rarity: 'Common',
        story: `Peony is the keeper of whispers. Every glass bead on her gown records a memory from a grander age—the scent of forgotten gardens and the echo of old stories. They say when moonlight hits a quiet room, Peony's beads turn into a swarm of golden fireflies. She keeps her eyes closed to savor a dream of eternal belonging. With her, you are never truly alone.

The Echo of the Needle

In the quiet courtyards of ancient Malacca, legend speaks of a blind seamstress who could "see" the souls of others through her fingertips. She spent her life stitching the secret hopes of young brides into Kasut Manek (beaded shoes). Peony is the living embodiment of those stitched secrets. It is said that if you whisper a wish to her, she captures it in a glass bead so it may never be forgotten by time.

She represents Heritage and Emotional Continuity. She pays homage to the Peranakan (Straits Chinese) craft of beadwork, symbolizing how history is not just read in books, but felt through the patient, silent labor of the heart.`,
        image: '/character-peony.webp',
        silhouette: '/character-peony.webp',
        color: '#AEC6CF'
      },
      {
        id: 'c2-stella',
        name: 'Cinnabar',
        seriesId: 's1-embroidered-dream',
        rarity: 'Common',
        story: `Cinnabar's crown is so grand that even the strongest winds cannot stir her. She represents the fusion of hope and prosperity, the fire of a thousand sunsets. Folklore tells of a maiden who crossed vast oceans to find her fate in the stars. She closes her eyes to pray for travelers and dreamers; she is the patron of "intertwined fates." If you seek a sign to start a new chapter, Cinnabar is the one whispering the way.

The Red Navigator

During the era of the Great Migration, when wooden junks braved the South China Sea, Cinnabar was the spirit of the red silk banners flown to guide ships home. Folklore says she once stood upon a limestone cliff, her crimson robes glowing like a lighthouse. Her heavy phoenix crown is said to be forged from the gratitude of those who survived the waves and found a new home in the Nusantara.

She represents Resilience and Fusion. She bridges the gap between ancestral roots and new beginnings, embodying the fiery spirit of the Malaysian diaspora and their contribution to a prosperous, shared future.`,
        image: '/character-cinnabar.webp',
        silhouette: '/character-cinnabar.webp',
        color: '#FFD1DC'
      },
      {
        id: 'c3-nova',
        name: 'Emerald',
        seriesId: 's1-embroidered-dream',
        rarity: 'Rare',
        story: `Emerald listens to the heartbeat of the earth. Draped in a mantle of deep forest motifs and crowned with gilded flora, she sits atop an altar of sun-baked bricks. She is the silent protector of the wild and the untamed. If you catch the scent of fresh rain and ancient moss in your sleep, it is Emerald sitting by your side, weaving a dream of unshakable strength.

Deep within the rainforests of Borneo, Emerald is known as the "Spirit of the Canopy." It is whispered that the intricate lace on her mantle is not made of thread, but of Sulam (embroidery) patterns she traced from the veins of ancient leaves. When the land grows weary, she breathes life back into the soil. She remains eyes-closed because her senses are tethered to the jungle—every falling leaf is a thought, and every flowing stream is her pulse.

She represents Nature and Foundation. She reflects the sacred connection between Malaysians and their tropical landscape, reminding us that true strength comes from remaining deeply rooted in the earth.`,
        image: '/character-emerald.webp',
        silhouette: '/character-emerald.webp',
        color: '#E6E6FA'
      },
      {
        id: 'c4-aurora',
        name: 'Indigo',
        seriesId: 's1-embroidered-dream',
        rarity: 'Secret',
        story: `Indigo is a muse who hides in the deep shadows of time. She is the spirit of intuition, responsible for catching falling starlight and dyeing it into the patterns of celestial silk. If you suddenly find a brilliant spark of inspiration, it is because Indigo secretly touched your thoughts. She keeps her eyes closed to visualize the future before she weaves it into reality. To her, life is a canvas of infinite, mysterious blues.

Legend has it that Indigo was a weaver who found that no earthly dye could capture the depth of the midnight sea. She climbed the peaks of Mount Kinabalu to catch falling stars in her dye-vat, creating the first Batik patterns of "Star and Wave." She uses these celestial fabrics to wrap around confused souls, granting them the clarity of the ocean. She is the patron of artists, sewing the wisdom of the tides into the fabric of human creativity.

She represents Intuition and Creativity. She connects the traditional Malay art of Batik with the vast mystery of the maritime Silk Road, symbolizing the fluid and boundless nature of the Malaysian artistic soul.`,
        image: '/gallery-poster7.webp',
        silhouette: '/gallery-poster7.webp',
        color: '#FDFD96'
      }
    ]
  },
  {
    id: 's2-soul-of-nusantara',
    name: 'SOUL OF NUSANTARA SERIES',
    description: `Echoes of a forgotten land.
Draped in heritage, bound by silence.
They close their eyes to guard the secrets of the past.`,
    price: 49.90,
    image: '/series-soul-nusantara-poster.webp',
    galleryAppendCharacters: false,
    galleryStrip: [
      { image: '/nusantara-gallery-first.webp', text: 'SOUL OF NUSANTARA' },
      { image: '/nusantara-gallery-1.webp', text: 'KNOCK KNOCK' },
      { image: '/nusantara-gallery-2.webp', text: 'KNOCK KNOCK' },
      { image: '/nusantara-gallery-4.webp', text: 'KNOCK KNOCK' },
      { image: '/nusantara-gallery-5.webp', text: 'KNOCK KNOCK' },
    ],
    characters: [
      {
        id: 'c5-fern',
        name: 'Keris',
        seriesId: 's2-soul-of-nusantara',
        rarity: 'Common',
        story: `Keris is the embodiment of a dormant blade. He stands in a posture of restrained power, wrapped in fabrics stained with the soot of ancient forges. His eyes are closed, feeling the air for the slightest vibration of injustice. He does not speak; his presence is the shadow that guards the gate between the seen and the unseen.

Legend tells of a master blacksmith in the rainforests of Perak who forged a blade using seven types of metal and a fallen star. It was said the blade had a soul of its own. When the blacksmith grew too old to defend his village, the blade transformed into a silent boy with silver hair—Keris. He fought off invaders not with blood, but by absorbing their shadows. To this day, people believe that a Keris left under a pillow can manifest this boy to ward off nightmares.

He represents Inner Strength and Silent Protection. In Malaysian culture, the Keris is a symbol of heroism and sovereignty. This character reminds us that true power is not found in aggression, but in the quiet resolve to protect what we love.`,
        image: '/nusantara-gallery-1.webp',
        silhouette: '/nusantara-gallery-1.webp',
        color: '#B2D8B2'
      },
      {
        id: 'c6-rafflesia',
        name: 'Dalang',
        seriesId: 's2-soul-of-nusantara',
        rarity: 'Rare',
        story: `A boy who does not speak, Dalang is the silent master of the spiritual world. Wrapped in fabrics stained with the colors of ancient secrets, he stands with his eyes closed to "see" the unseen connections of the universe. In his hands, he does not hold shadows; he holds the very threads of creation, drawing them into being with glowing gold.

Legend has it that centuries ago, the Wayang Kulit puppets were silent. One day, a young puppet master was chosen to perform for a royal wedding. He was mute but possessed a secret: he could paint with moonlight.

On the night of the performance, instead of using strings, he painted a web of glowing silk between his fingers. As he moved his hands, the moonlight threads entered the parchment puppets. The shadows began to speak with ten thousand whispers—the accumulated voices of forgotten ancestors. The performance was so powerful that the shadows on the screen briefly materialized as protectors of the village. The boy closed his eyes forever, realizing his true form was as the weaver of these eternal threads.

He represents Intuition and the Unseen Forces of Destiny. Inspired by the traditional Malay Dalang, this figure symbolizes the invisible power that connects past and future. His golden, drawn threads represent the wisdom and inspiration that guide our hands even when the path is not visible. He is a reminder that the strongest connections are those we cannot see, but only feel.`,
        image: '/nusantara-gallery-2.webp',
        silhouette: '/nusantara-gallery-2.webp',
        color: '#FFB6C1'
      }
    ]
  }
];
