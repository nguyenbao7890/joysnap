import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface AnhJoyProps {
  mood?: 'idle' | 'happy' | 'thinking';
  equippedId?: string | null;
  variant?: '3d' | 'svg';
  className?: string;
  onTickle?: () => void;
  onOpenWardrobe?: () => void;
  showControls?: boolean;
  tickleLabel?: string;
  wardrobeLabel?: string;
}

export const AnhJoySvg: React.FC<{ mood?: string; equippedId?: string | null; className?: string }> = ({
  mood = 'happy',
  equippedId,
  className = 'size-full',
}) => {
  return (
    <svg
      viewBox="0 0 240 220"
      fill="none"
      role="img"
      aria-label={`Joy (${mood})`}
      className={className}
      data-equipped={equippedId || ''}
    >
      {/* Floating stars / sparkles */}
      <path
        d="M42 84L46 92L55 93L48.5 99L50 108L42 103.5L34 108L35.5 99L29 93L38 92L42 84Z"
        fill="#FACC15"
        stroke="#EAB308"
        strokeWidth="2"
      />
      <path
        d="M196 58L201 68L212 69.5L204 77L206 88L196 82.5L186 88L188 77L180 69.5L191 68L196 58Z"
        fill="#FACC15"
        stroke="#EAB308"
        strokeWidth="2"
      />
      {/* Grass hill base */}
      <ellipse cx="120" cy="186" rx="76" ry="18" fill="#A16207" />
      <ellipse cx="120" cy="180" rx="76" ry="16" fill="#84CC16" />
      <ellipse cx="120" cy="178" rx="68" ry="12" fill="#A3E635" />
      <circle cx="72" cy="180" r="4" fill="#FDE047" />
      <circle cx="66" cy="184" r="3" fill="#93C5FD" />
      <circle cx="166" cy="181" r="4" fill="#FCA5A5" />

      {/* Hero Cape behind body */}
      {equippedId === 'hero_cape' && (
        <path
          d="M78 106 L54 166 Q120 180 186 166 L162 106 Z"
          fill="#EF4444"
          stroke="#B91C1C"
          strokeWidth="3"
        />
      )}

      {/* Backpack edge */}
      {equippedId === 'adventure_backpack' && (
        <rect x="64" y="96" width="112" height="58" rx="18" fill="#D97706" stroke="#92400E" strokeWidth="3" />
      )}

      {/* Legs */}
      <rect x="96" y="150" width="16" height="24" rx="8" fill="#6EE7B7" stroke="#34D399" strokeWidth="2.5" />
      <rect x="128" y="150" width="16" height="24" rx="8" fill="#6EE7B7" stroke="#34D399" strokeWidth="2.5" />

      {/* Waving arms */}
      <rect
        x="58"
        y="96"
        width="18"
        height="34"
        rx="9"
        transform="rotate(-38 67 113)"
        fill="#6EE7B7"
        stroke="#34D399"
        strokeWidth="2.5"
      />
      <rect
        x="164"
        y="88"
        width="18"
        height="34"
        rx="9"
        transform="rotate(40 173 105)"
        fill="#6EE7B7"
        stroke="#34D399"
        strokeWidth="2.5"
      />

      {/* Sprout stem & leaves */}
      <path d="M120 72C120 56 120 48 120 42" stroke="#22C55E" strokeWidth="7" strokeLinecap="round" />
      <path
        d="M120 46C106 32 82 28 74 40C72 52 94 60 120 46Z"
        fill="#4ADE80"
        stroke="#16A34A"
        strokeWidth="2.5"
      />
      <path
        d="M120 46C134 26 158 22 168 35C168 48 144 58 120 46Z"
        fill="#4ADE80"
        stroke="#16A34A"
        strokeWidth="2.5"
      />

      {/* Round mint-green body */}
      <defs>
        <radialGradient id="joyBodyGrad" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#D1FAE5" />
          <stop offset="52%" stopColor="#86EFAC" />
          <stop offset="100%" stopColor="#4ADE80" />
        </radialGradient>
      </defs>
      <circle cx="120" cy="114" r="48" fill="url(#joyBodyGrad)" stroke="#34D399" strokeWidth="3" />

      {/* Eyes */}
      <circle cx="99" cy="112" r="7.5" fill="#1E293B" />
      <circle cx="96.8" cy="109.5" r="2.6" fill="#FFFFFF" />
      <circle cx="141" cy="112" r="7.5" fill="#1E293B" />
      <circle cx="138.8" cy="109.5" r="2.6" fill="#FFFFFF" />

      {/* Rosy cheeks */}
      <ellipse cx="86" cy="123" rx="7" ry="4.5" fill="#FDA4AF" opacity="0.85" />
      <ellipse cx="154" cy="123" rx="7" ry="4.5" fill="#FDA4AF" opacity="0.85" />

      {/* Cute open smile */}
      <path
        d="M111 124 Q120 135 129 124 Z"
        fill="#881337"
        stroke="#881337"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <ellipse cx="120" cy="128" rx="4.5" ry="2.2" fill="#FB7185" />

      {/* Equipped Hats / Glasses */}
      {equippedId === 'detective_hat' && (
        <g>
          <ellipse cx="120" cy="70" rx="38" ry="8" fill="#B45309" stroke="#78350F" strokeWidth="2.5" />
          <path d="M92 70 Q120 42 148 70 Z" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
        </g>
      )}
      {equippedId === 'chef_hat' && (
        <g>
          <rect x="95" y="60" width="50" height="12" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="104" cy="52" r="13" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="120" cy="48" r="15" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="136" cy="52" r="13" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
        </g>
      )}
      {equippedId === 'cloud_hat' && (
        <g>
          <circle cx="102" cy="64" r="13" fill="#F0F9FF" stroke="#7DD3FC" strokeWidth="2" />
          <circle cx="120" cy="58" r="16" fill="#FFFFFF" stroke="#7DD3FC" strokeWidth="2" />
          <circle cx="138" cy="64" r="13" fill="#F0F9FF" stroke="#7DD3FC" strokeWidth="2" />
        </g>
      )}
      {equippedId === 'explorer_hat' && (
        <g>
          <ellipse cx="120" cy="71" rx="44" ry="9" fill="#EAB308" stroke="#A16207" strokeWidth="2.5" />
          <path d="M90 71 Q120 44 150 71 Z" fill="#FACC15" stroke="#A16207" strokeWidth="2.5" />
        </g>
      )}
      {equippedId === 'lab_goggles' && (
        <g>
          <rect x="85" y="101" width="28" height="20" rx="8" fill="#BAE6FD" fillOpacity="0.55" stroke="#0284C7" strokeWidth="3" />
          <rect x="127" y="101" width="28" height="20" rx="8" fill="#BAE6FD" fillOpacity="0.55" stroke="#0284C7" strokeWidth="3" />
          <line x1="113" y1="111" x2="127" y2="111" stroke="#0284C7" strokeWidth="3" />
        </g>
      )}
      {equippedId === 'star_glasses' && (
        <g>
          <circle cx="99" cy="112" r="13" fill="#FEF08A" fillOpacity="0.35" stroke="#EAB308" strokeWidth="3" />
          <circle cx="141" cy="112" r="13" fill="#FEF08A" fillOpacity="0.35" stroke="#EAB308" strokeWidth="3" />
          <line x1="112" y1="112" x2="128" y2="112" stroke="#EAB308" strokeWidth="3" />
        </g>
      )}
      {equippedId === 'astronaut_helmet' && (
        <circle
          cx="120"
          cy="112"
          r="55"
          fill="#E0F2FE"
          fillOpacity="0.28"
          stroke="#38BDF8"
          strokeWidth="4"
        />
      )}
    </svg>
  );
};

export const AnhJoyMascot: React.FC<AnhJoyProps> = ({
  mood = 'idle',
  equippedId = null,
  variant = '3d',
  className = 'h-48 w-48 sm:h-56 sm:w-56',
  onTickle,
  onOpenWardrobe,
  showControls = true,
  tickleLabel = 'Cù lét Anh Joy',
  wardrobeLabel = 'Mở tủ đồ của Anh Joy',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const bounceRef = useRef<number>(0);
  const equippedRef = useRef<string | null>(equippedId);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    equippedRef.current = equippedId;
  }, [equippedId]);

  useEffect(() => {
    if (variant !== '3d' || !mountRef.current) return;
    const container = mountRef.current;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 224;
    const height = container.clientHeight || 224;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 5.4);
    camera.lookAt(0, 0.05, 0);

    // Soft toy-like lighting
    const ambient = new THREE.AmbientLight(0xffffff, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.25);
    keyLight.position.set(2.5, 4, 4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.65);
    rimLight.position.set(-3, 2, -2);
    scene.add(rimLight);

    // Grass hill base (matching screenshot step_50_shot_1.png!)
    const hillGroup = new THREE.Group();
    const hillGeo = new THREE.SphereGeometry(1.45, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.42);
    hillGeo.scale(1.05, 0.48, 0.85);
    const hillMat = new THREE.MeshToonMaterial({ color: 0x7cb518 });
    const hill = new THREE.Mesh(hillGeo, hillMat);
    hill.position.set(0, -1.42, 0);
    hillGroup.add(hill);

    // Little colorful pebbles on hill
    const pebble1 = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.4 })
    );
    pebble1.position.set(-0.75, -1.08, 0.55);
    hillGroup.add(pebble1);

    const pebble2 = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.4 })
    );
    pebble2.position.set(0.68, -1.1, 0.5);
    hillGroup.add(pebble2);
    scene.add(hillGroup);

    // Joy character root
    const joyGroup = new THREE.Group();
    joyGroup.position.set(0, -0.08, 0);
    scene.add(joyGroup);

    // Body sphere
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x8fd6a8,
      roughness: 0.45,
      metalness: 0.02,
    });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.92, 40, 40), bodyMat);
    body.scale.set(1.03, 0.98, 0.96);
    joyGroup.add(body);

    // Cute chubby legs
    const limbMat = new THREE.MeshStandardMaterial({ color: 0x7bc998, roughness: 0.45 });
    const legGeo = new THREE.CapsuleGeometry(0.16, 0.22, 10, 16);
    const leftLeg = new THREE.Mesh(legGeo, limbMat);
    leftLeg.position.set(-0.36, -0.88, 0.05);
    joyGroup.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeo, limbMat);
    rightLeg.position.set(0.36, -0.88, 0.05);
    joyGroup.add(rightLeg);

    // Waving arms
    const armGeo = new THREE.CapsuleGeometry(0.15, 0.28, 10, 16);
    const leftArm = new THREE.Mesh(armGeo, limbMat);
    leftArm.position.set(-0.95, -0.05, 0.1);
    leftArm.rotation.z = 0.65;
    joyGroup.add(leftArm);

    const rightArm = new THREE.Mesh(armGeo, limbMat);
    rightArm.position.set(0.95, 0.05, 0.1);
    rightArm.rotation.z = -0.75;
    joyGroup.add(rightArm);

    // Eyes
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.15 });
    const highlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.135, 20, 20), eyeMat);
    leftEye.position.set(-0.35, 0.04, 0.83);
    joyGroup.add(leftEye);

    const leftShine = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), highlightMat);
    leftShine.position.set(-0.39, 0.09, 0.94);
    joyGroup.add(leftShine);

    const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.135, 20, 20), eyeMat);
    rightEye.position.set(0.35, 0.04, 0.83);
    joyGroup.add(rightEye);

    const rightShine = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), highlightMat);
    rightShine.position.set(0.31, 0.09, 0.94);
    joyGroup.add(rightShine);

    // Rosy cheeks
    const cheekMat = new THREE.MeshStandardMaterial({ color: 0xf48fb1, roughness: 0.5 });
    const cheekGeo = new THREE.SphereGeometry(0.12, 16, 16);
    cheekGeo.scale(1.25, 0.8, 0.5);

    const leftCheek = new THREE.Mesh(cheekGeo, cheekMat);
    leftCheek.position.set(-0.54, -0.14, 0.76);
    joyGroup.add(leftCheek);

    const rightCheek = new THREE.Mesh(cheekGeo, cheekMat);
    rightCheek.position.set(0.54, -0.14, 0.76);
    joyGroup.add(rightCheek);

    // Cute open mouth
    const mouthMat = new THREE.MeshBasicMaterial({ color: 0x7f1d1d });
    const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), mouthMat);
    mouth.scale.set(1.2, 0.85, 0.45);
    mouth.position.set(0, -0.18, 0.88);
    joyGroup.add(mouth);

    // Sprout stem + two plump leaves on top
    const sproutGroup = new THREE.Group();
    sproutGroup.position.set(0, 0.88, 0);
    joyGroup.add(sproutGroup);

    const leafMat = new THREE.MeshStandardMaterial({ color: 0x4caf50, roughness: 0.38 });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.34, 12), leafMat);
    stem.position.set(0, 0.14, 0);
    sproutGroup.add(stem);

    const leafGeo = new THREE.SphereGeometry(0.28, 20, 16);
    leafGeo.scale(1.45, 0.45, 0.75);

    const leftLeaf = new THREE.Mesh(leafGeo, leafMat);
    leftLeaf.position.set(-0.34, 0.3, 0);
    leftLeaf.rotation.z = 0.32;
    sproutGroup.add(leftLeaf);

    const rightLeaf = new THREE.Mesh(leafGeo, leafMat);
    rightLeaf.position.set(0.34, 0.33, 0);
    rightLeaf.rotation.z = -0.28;
    sproutGroup.add(rightLeaf);

    // Accessory group (hats/glasses/cape)
    const accessoryGroup = new THREE.Group();
    joyGroup.add(accessoryGroup);

    const buildAccessory = (accId: string | null) => {
      while (accessoryGroup.children.length > 0) {
        accessoryGroup.remove(accessoryGroup.children[0]);
      }
      if (!accId) return;
      if (accId === 'detective_hat' || accId === 'explorer_hat') {
        const color = accId === 'detective_hat' ? 0xd97706 : 0xfacc15;
        const brim = new THREE.Mesh(
          new THREE.CylinderGeometry(0.7, 0.75, 0.08, 24),
          new THREE.MeshStandardMaterial({ color, roughness: 0.5 })
        );
        brim.position.set(0, 0.82, 0.05);
        const crown = new THREE.Mesh(
          new THREE.SphereGeometry(0.45, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
          new THREE.MeshStandardMaterial({ color, roughness: 0.5 })
        );
        crown.position.set(0, 0.82, 0.05);
        accessoryGroup.add(brim, crown);
      } else if (accId === 'chef_hat' || accId === 'cloud_hat') {
        const puffMat = new THREE.MeshStandardMaterial({
          color: accId === 'chef_hat' ? 0xffffff : 0xe0f2fe,
          roughness: 0.35,
        });
        [-0.26, 0, 0.26].forEach((x, idx) => {
          const puff = new THREE.Mesh(new THREE.SphereGeometry(idx === 1 ? 0.3 : 0.24, 16, 16), puffMat);
          puff.position.set(x, 0.94 + (idx === 1 ? 0.06 : 0), 0.06);
          accessoryGroup.add(puff);
        });
      } else if (accId === 'hero_cape') {
        const cape = new THREE.Mesh(
          new THREE.ConeGeometry(0.95, 1.35, 20, 1, true),
          new THREE.MeshStandardMaterial({ color: 0xef4444, side: THREE.DoubleSide, roughness: 0.5 })
        );
        cape.position.set(0, -0.35, -0.35);
        cape.rotation.x = 0.22;
        accessoryGroup.add(cape);
      } else if (accId === 'lab_goggles' || accId === 'star_glasses') {
        const rimColor = accId === 'lab_goggles' ? 0x0284c7 : 0xeab308;
        const rimMat = new THREE.MeshStandardMaterial({ color: rimColor, roughness: 0.3 });
        const leftRim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 12, 24), rimMat);
        leftRim.position.set(-0.35, 0.04, 0.9);
        const rightRim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 12, 24), rimMat);
        rightRim.position.set(0.35, 0.04, 0.9);
        accessoryGroup.add(leftRim, rightRim);
      } else if (accId === 'astronaut_helmet') {
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(1.12, 28, 28),
          new THREE.MeshPhysicalMaterial({
            color: 0xbae6fd,
            transparent: true,
            opacity: 0.26,
            roughness: 0.1,
          })
        );
        accessoryGroup.add(dome);
      } else if (accId === 'adventure_backpack') {
        const pack = new THREE.Mesh(
          new THREE.BoxGeometry(1.1, 0.85, 0.5),
          new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.55 })
        );
        pack.position.set(0, -0.1, -0.68);
        accessoryGroup.add(pack);
      }
    };

    let lastEquipped = equippedRef.current;
    buildAccessory(lastEquipped);

    // Floating golden diamond sparkles (matching step_50_shot_1.png!)
    const sparkleMat = new THREE.MeshStandardMaterial({
      color: 0xeab308,
      emissive: 0xfef08a,
      emissiveIntensity: 0.35,
      roughness: 0.25,
    });
    const sparkleGeo = new THREE.OctahedronGeometry(0.16, 0);
    const sparkleLeft = new THREE.Mesh(sparkleGeo, sparkleMat);
    sparkleLeft.position.set(-1.22, 0.32, 0.2);
    scene.add(sparkleLeft);

    const sparkleRight = new THREE.Mesh(sparkleGeo, sparkleMat);
    sparkleRight.position.set(1.18, 0.72, 0.2);
    scene.add(sparkleRight);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (lastEquipped !== equippedRef.current) {
        lastEquipped = equippedRef.current;
        buildAccessory(lastEquipped);
      }

      // Tickle jump decay
      if (bounceRef.current > 0.001) {
        bounceRef.current *= 0.92;
      } else {
        bounceRef.current = 0;
      }

      const tickleJump = Math.sin(bounceRef.current * Math.PI * 3) * bounceRef.current * 0.45;
      const idleBob = Math.sin(t * 2.4) * 0.055;
      joyGroup.position.y = -0.08 + idleBob + Math.max(0, tickleJump);
      joyGroup.rotation.y = Math.sin(t * 1.4) * 0.14 + bounceRef.current * 1.6;
      joyGroup.rotation.z = mood === 'thinking' ? 0.08 + Math.sin(t * 2) * 0.04 : Math.sin(t * 1.8) * 0.03;

      rightArm.rotation.z = -0.75 + Math.sin(t * 4.2) * 0.22 - bounceRef.current * 0.5;
      leftArm.rotation.z = 0.65 - Math.sin(t * 3.6) * 0.14 + bounceRef.current * 0.5;
      sproutGroup.rotation.z = Math.sin(t * 3.1) * 0.09;

      sparkleLeft.rotation.y = t * 1.8;
      sparkleLeft.position.y = 0.32 + Math.sin(t * 2.6) * 0.08;
      sparkleRight.rotation.y = -t * 1.6;
      sparkleRight.position.y = 0.72 + Math.cos(t * 2.4) * 0.09;

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 224;
      const h = container.clientHeight || 224;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, [variant, mood]);

  const handleTickleClick = () => {
    bounceRef.current = 1.0;
    onTickle?.();
  };

  return (
    <div className={`relative isolate ${className}`}>
      <div
        className="size-full"
        data-testid="anh-joy-3d"
        role="img"
        aria-label={`Joy (${mood})`}
        data-equipped={equippedId || ''}
      >
        {variant === 'svg' || webglFailed ? (
          <AnhJoySvg mood={mood} equippedId={equippedId} />
        ) : (
          <div ref={mountRef} className="size-full overflow-hidden" />
        )}
      </div>

      {showControls && (
        <>
          <button
            type="button"
            aria-label={tickleLabel}
            onClick={handleTickleClick}
            className="absolute inset-[18%_15%] z-10 cursor-pointer rounded-[45%] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          />
          {onOpenWardrobe && (
            <button
              type="button"
              aria-label={wardrobeLabel}
              onClick={onOpenWardrobe}
              className="absolute right-1 bottom-2 z-20 grid size-10 cursor-pointer place-items-center rounded-full border border-amber-200 bg-white text-amber-900 shadow-sm hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-sky-600"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-5"
                aria-hidden="true"
              >
                <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z" />
              </svg>
            </button>
          )}
        </>
      )}
    </div>
  );
};
