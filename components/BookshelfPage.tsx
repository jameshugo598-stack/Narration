import React, { useState, useEffect, useRef, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Html, Preload } from '@react-three/drei';
import * as THREE from 'three';
import { searchAudiobooks } from '../services/itunesService';
import { Audiobook } from '../types';
import { NARRATORS, POPULAR_BOOK_SEARCH_TERMS, AUDIBLE_TAG } from '../constants';

/* ------------------------------------------------------------------ */
/*  Single 3D Book                                                     */
/* ------------------------------------------------------------------ */

interface Book3DProps {
  book: Audiobook;
  position: [number, number, number];
  narrator?: string;
}

function Book3D({ book, position, narrator }: Book3DProps) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const [hovered, setHovered] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [coverTexture, setCoverTexture] = useState<THREE.Texture | null>(null);

  const targetZ = useRef(position[2]);
  const targetRotY = useRef(0);

  // Load texture via an Image element with crossOrigin
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const tex = new THREE.Texture(img);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      setCoverTexture(tex);
    };
    img.onerror = () => {
      console.log('[v0] Failed to load cover:', book.artworkUrl100);
    };
    img.src = book.artworkUrl100;
  }, [book.artworkUrl100]);

  useEffect(() => {
    targetZ.current = hovered && !flipped ? position[2] + 0.5 : position[2];
  }, [hovered, flipped, position]);

  useEffect(() => {
    targetRotY.current = flipped ? Math.PI : 0;
  }, [flipped]);

  useFrame(() => {
    if (!meshRef.current) return;
    meshRef.current.position.z = THREE.MathUtils.lerp(
      meshRef.current.position.z, targetZ.current, 0.08
    );
    meshRef.current.rotation.y = THREE.MathUtils.lerp(
      meshRef.current.rotation.y, targetRotY.current, 0.06
    );
  });

  const audibleUrl = `https://www.audible.com/search?keywords=${encodeURIComponent(book.collectionName)}&tag=${AUDIBLE_TAG}`;

  return (
    <group position={position}>
      <mesh
        ref={meshRef}
        position={[0, 0, 0]}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setHovered(false); document.body.style.cursor = 'default'; }}
        onClick={(e) => { e.stopPropagation(); setFlipped(prev => !prev); }}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1, 1.4, 0.2]} />

        {/* +x right edge */}
        <meshStandardMaterial attach="material-0" color="#f5f0e8" roughness={0.95} />
        {/* -x left/spine */}
        <meshStandardMaterial attach="material-1" color="#1a1a1a" roughness={0.8} />
        {/* +y top */}
        <meshStandardMaterial attach="material-2" color="#f5f0e8" roughness={0.95} />
        {/* -y bottom */}
        <meshStandardMaterial attach="material-3" color="#f5f0e8" roughness={0.95} />
        {/* +z front (cover) */}
        {coverTexture ? (
          <meshStandardMaterial attach="material-4" map={coverTexture} roughness={0.5} />
        ) : (
          <meshStandardMaterial attach="material-4" color="#E60000" roughness={0.8} />
        )}
        {/* -z back */}
        <meshStandardMaterial attach="material-5" color="#111111" roughness={0.85} />

        {/* Hover glow */}
        {hovered && !flipped && (
          <mesh scale={[1.06, 1.46, 0.26]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshBasicMaterial color="#E60000" transparent opacity={0.2} />
          </mesh>
        )}

        {/* Back cover info */}
        {flipped && (
          <Html
            position={[0, 0, -0.12]}
            rotation={[0, Math.PI, 0]}
            transform
            distanceFactor={1.5}
            style={{ pointerEvents: 'auto' }}
          >
            <div
              className="w-[180px] bg-[#0a0a0a] border border-white/10 p-4 flex flex-col items-center text-center"
              style={{ fontFamily: "'Oswald', sans-serif" }}
            >
              <p className="text-white text-[10px] font-bold uppercase tracking-[0.2em] mb-2 line-clamp-2 leading-tight">
                {book.collectionName}
              </p>
              <p className="text-white/50 text-[9px] uppercase tracking-widest mb-1">
                {book.artistName}
              </p>
              {narrator && (
                <p className="text-[#E60000] text-[9px] font-bold uppercase tracking-widest mb-3">
                  Narrated by {narrator}
                </p>
              )}
              <a
                href={audibleUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="w-full py-2 bg-[#E60000] text-white text-[9px] font-bold uppercase tracking-[0.2em] text-center hover:bg-white hover:text-black transition-all duration-300 block"
              >
                View on Audible
              </a>
              <button
                onClick={(e) => { e.stopPropagation(); setFlipped(false); }}
                className="mt-2 text-white/30 text-[8px] uppercase tracking-widest hover:text-white transition-colors"
              >
                Flip Back
              </button>
            </div>
          </Html>
        )}
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Bookshelf Scene                                                    */
/* ------------------------------------------------------------------ */

interface BookshelfSceneProps {
  books: { book: Audiobook; narrator?: string }[];
}

function BookshelfScene({ books }: BookshelfSceneProps) {
  const cols = Math.min(books.length, 6);
  const rows = Math.ceil(books.length / cols);
  const spacingX = 1.3;
  const spacingY = 1.7;

  return (
    <group>
      {books.map((item, i) => {
        const row = Math.floor(i / cols);
        const col = i % cols;
        const x = (col - (cols - 1) / 2) * spacingX;
        const y = ((rows - 1) / 2 - row) * spacingY;
        return (
          <Book3D
            key={item.book.collectionId}
            book={item.book}
            position={[x, y, 0]}
            narrator={item.narrator}
          />
        );
      })}

      {/* Wooden shelves under each row */}
      {Array.from({ length: rows }).map((_, row) => {
        const y = ((rows - 1) / 2 - row) * spacingY - 0.75;
        const shelfWidth = cols * spacingX + 0.6;
        return (
          <mesh key={`shelf-${row}`} position={[0, y, -0.15]} receiveShadow>
            <boxGeometry args={[shelfWidth, 0.06, 0.5]} />
            <meshStandardMaterial color="#2a1f14" roughness={0.95} />
          </mesh>
        );
      })}

      {/* Back panel */}
      <mesh position={[0, 0, -0.45]} receiveShadow>
        <boxGeometry args={[cols * spacingX + 1, rows * spacingY + 0.8, 0.05]} />
        <meshStandardMaterial color="#0d0906" roughness={1} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Responsive Camera                                                  */
/* ------------------------------------------------------------------ */

function ResponsiveCamera() {
  const { viewport, camera } = useThree();
  useFrame(() => {
    const targetZ = viewport.width < 6 ? 8 : 5.5;
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.02);
  });
  return null;
}

/* ------------------------------------------------------------------ */
/*  Main Page Component                                                */
/* ------------------------------------------------------------------ */

export function BookshelfPage() {
  const [books, setBooks] = useState<{ book: Audiobook; narrator?: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function fetchBooks() {
      try {
        const terms = POPULAR_BOOK_SEARCH_TERMS.slice(0, 6);
        const results = await Promise.all(terms.map(t => searchAudiobooks(t)));
        const flat = results.flat();

        const seen = new Map<number, Audiobook>();
        flat.forEach(b => { if (!seen.has(b.collectionId)) seen.set(b.collectionId, b); });
        const unique = Array.from(seen.values()).slice(0, 12);

        const withNarrators = unique.map(book => {
          const matched = NARRATORS.find(n =>
            book.description?.toLowerCase().includes(n.name.toLowerCase()) ||
            book.artistName.toLowerCase().includes(n.name.toLowerCase())
          );
          return { book, narrator: matched?.name };
        });

        if (!cancelled) {
          console.log('[v0] Fetched books:', withNarrators.length);
          setBooks(withNarrators);
        }
      } catch (err) {
        console.error('[v0] Failed to fetch bookshelf data', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchBooks();
    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return (
      <div className="pt-20 bg-black min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-[#E60000] border-t-transparent rounded-full animate-spin" />
          <p className="text-white/40 text-xs uppercase tracking-[0.3em] font-bold" style={{ fontFamily: "'Oswald', sans-serif" }}>
            Loading shelf...
          </p>
        </div>
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="pt-20 bg-black min-h-screen flex items-center justify-center">
        <p className="text-white/40 text-xs uppercase tracking-[0.3em] font-bold" style={{ fontFamily: "'Oswald', sans-serif" }}>
          No books found.
        </p>
      </div>
    );
  }

  return (
    <div className="pt-20 bg-black" style={{ minHeight: '100vh' }}>
      <div className="px-4 pt-8 pb-4 max-w-7xl mx-auto w-full">
        <div className="border-l-4 border-[#E60000] pl-6">
          <h2 className="text-3xl font-black uppercase tracking-tighter text-white" style={{ fontFamily: "'Oswald', sans-serif" }}>
            Digital Bookshelf
          </h2>
          <p className="text-white/40 text-xs uppercase tracking-[0.3em] mt-1 font-bold">
            Hover to browse. Click to flip. Drag to orbit.
          </p>
        </div>
      </div>

      <div style={{ width: '100%', height: '70vh' }}>
        <Canvas
          shadows
          camera={{ position: [0, 0.3, 5.5], fov: 50 }}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.2,
          }}
          style={{ background: '#050505' }}
        >
          <ambientLight intensity={0.5} color="#ffeedd" />
          <pointLight
            position={[3, 3, 4]}
            intensity={40}
            color="#ff9944"
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          <pointLight position={[-3, 2, 3]} intensity={15} color="#ffcc88" />
          <spotLight
            position={[0, 4, 2]}
            angle={0.5}
            penumbra={0.8}
            intensity={20}
            color="#fff5e6"
            castShadow
          />

          <Suspense fallback={null}>
            <BookshelfScene books={books} />
          </Suspense>

          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.8, 0]} receiveShadow>
            <planeGeometry args={[20, 20]} />
            <meshStandardMaterial color="#1a1008" roughness={0.95} metalness={0.05} />
          </mesh>

          <ContactShadows
            position={[0, -1.79, 0]}
            opacity={0.5}
            scale={12}
            blur={2.5}
            far={4}
            color="#000000"
          />

          <OrbitControls
            enablePan={false}
            minAzimuthAngle={-Math.PI / 4}
            maxAzimuthAngle={Math.PI / 4}
            minPolarAngle={Math.PI / 3}
            maxPolarAngle={Math.PI / 2.2}
            minDistance={3}
            maxDistance={10}
          />

          <ResponsiveCamera />
          <Preload all />
        </Canvas>
      </div>
    </div>
  );
}
