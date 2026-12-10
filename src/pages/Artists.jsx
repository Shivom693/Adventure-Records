import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import shivomImg from '../assets/shivom-tripathi.jpg';
import misfitImg from '../assets/misfit-arya.jpg';

const featuredArtists = [
  {
    name: 'SHIVOM TRIPATHI',
    genre: 'Singer & Vocalist',
    streams: '18.5K+',
    image: shivomImg,
    fallbackImage: '/shivom-tripathi.jpg',
    spotifyUrl: 'https://open.spotify.com/artist/439G7qeiwPOXymD0TKanAv',
    quote: 'Adventure Records gave me full control to distribute my original tracks while keeping 100% of my royalties.'
  },
  {
    name: 'MISFIT ARYA',
    genre: 'AFRO/HIP HOP',
    streams: '8.9K+',
    image: misfitImg,
    fallbackImage: '/misfit-arya.jpg',
    spotifyUrl: 'https://open.spotify.com/artist/2q02mJiPRekSgsmqD10bDT?si=f9R6daQWT7OTb72pe32uUg',
    quote: 'The daily streaming analytics console shows me exact geographic data on where my listeners are growing.'
  }
];

const artistTools = [
  {
    title: 'Instant Spotify & Apple Artist Verification',
    description: 'Claim your official profile checkmark on Spotify for Artists and Apple Music for Artists.'
  },
  {
    title: '100% Royalty Retention',
    description: 'Keep every rupee and cent earned from your streams, downloads, and sync licensing.'
  },
  {
    title: 'Release Scheduling',
    description: 'Set custom release dates, pre-save links, and submit store pitch notes in advance.'
  },
  {
    title: 'Automated Split Pay',
    description: 'Divide earnings directly across producers, featured vocalists, and songwriters.'
  }
];

const Artists = () => {
  return (
    <div className="relative pt-12 pb-24 overflow-x-hidden min-h-screen bg-white dark:bg-[#0a0a0a] text-[#0a0a0a] dark:text-white font-outfit">

      {/* Header (Left-aligned Editorial Split) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-12 border-b border-black/15 dark:border-white/15">
        <div className="max-w-3xl space-y-4 text-left">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
            Independent Artists Roster
          </p>
          <h1 className="font-heading font-black text-4xl sm:text-6xl text-[#0a0a0a] dark:text-white tracking-tight">
            Built for Independent Artists
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 text-base leading-relaxed">
            From home studio producers to touring acts, Adventure Records delivers direct store distribution without taking a cut of your royalties.
          </p>
        </div>
      </section>

      {/* Featured Artists Roster (Clean 2-Column Match) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="mb-8 text-left">
          <h2 className="font-heading font-bold text-2xl text-[#0a0a0a] dark:text-white">Releasing on Adventure Records</h2>
          <p className="text-zinc-600 dark:text-zinc-400 text-xs mt-1">Independent artists reaching global streaming audiences.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {featuredArtists.map((artist, idx) => {
            const CardComponent = artist.spotifyUrl ? 'a' : 'div';
            const cardProps = artist.spotifyUrl ? { href: artist.spotifyUrl, target: '_blank', rel: 'noopener noreferrer' } : {};

            return (
              <CardComponent
                key={idx}
                {...cardProps}
                className={`artist-card rounded-none overflow-hidden border border-black/20 dark:border-white/15 bg-[#111111] flex flex-col justify-between transition-colors ${
                  artist.spotifyUrl ? 'hover:border-black dark:hover:border-white cursor-pointer group' : ''
                }`}
              >
                <div className="relative h-72 sm:h-80 overflow-hidden photo-overlay">
                  <img
                    src={artist.image}
                    alt={artist.name}
                    className="w-full h-full object-cover object-top"
                    onError={(e) => {
                      if (artist.fallbackImage && e.target.src !== artist.fallbackImage) {
                        e.target.src = artist.fallbackImage;
                      }
                    }}
                  />
                  {/* Dark bottom scrim guarantees text readability */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-transparent pointer-events-none" />

                  <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4 z-10">
                    <div>
                      <h3
                        style={{ color: '#ffffff' }}
                        className="font-heading font-extrabold text-xl text-white"
                      >
                        {artist.name}
                      </h3>
                      <p
                        style={{ color: 'rgba(255, 255, 255, 0.85)' }}
                        className="text-xs font-semibold mt-0.5"
                      >
                        {artist.genre}
                      </p>
                    </div>
                    <span
                      style={{ color: '#ffffff', backgroundColor: '#0a0a0a', borderColor: 'rgba(255, 255, 255, 0.25)' }}
                      className="px-3 py-1 rounded-none border text-xs font-mono font-bold shrink-0"
                    >
                      {artist.streams} Streams
                    </span>
                  </div>
                </div>
                <div className="p-6 space-y-4 bg-[#111111]">
                  <p
                    style={{ color: 'rgba(255, 255, 255, 0.88)' }}
                    className="text-xs sm:text-sm leading-relaxed italic"
                  >
                    &ldquo;{artist.quote}&rdquo;
                  </p>
                  {artist.spotifyUrl && (
                    <div className="pt-2 border-t border-white/10">
                      <span
                        style={{ color: '#ffffff' }}
                        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider group-hover:underline"
                      >
                        Listen on Spotify ↗
                      </span>
                    </div>
                  )}
                </div>
              </CardComponent>
            );
          })}
        </div>
      </section>

      {/* Artist Tools & Benefits List */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-black/15 dark:border-white/15">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-2 text-left">
            <h2 className="font-heading font-bold text-3xl text-[#0a0a0a] dark:text-white">Everything an Artist Needs</h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm">Practical release tools tailored for solo acts and bands.</p>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {artistTools.map((tool, idx) => (
              <div key={idx} className="minimal-card p-6 rounded-none space-y-2">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0a0a0a] dark:text-white shrink-0" />
                  <h3 className="font-heading font-semibold text-base text-[#0a0a0a] dark:text-white">{tool.title}</h3>
                </div>
                <p className="text-zinc-600 dark:text-zinc-400 text-xs pl-6 leading-relaxed">{tool.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="p-8 sm:p-12 rounded-none bg-zinc-50 dark:bg-[#141414] border-2 border-black dark:border-white flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 text-left max-w-xl">
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#0a0a0a] dark:text-white">Ready to Release Your Music?</h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm">
              Upload your tracks today and deliver to Spotify, Apple Music, JioSaavn, and Wynk.
            </p>
          </div>
          <Link
            to="/signup"
            className="btn-primary inline-flex items-center gap-2 px-8 py-4 rounded-none font-semibold text-sm shrink-0"
          >
            Get Started Now <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

    </div>
  );
};

export default Artists;
