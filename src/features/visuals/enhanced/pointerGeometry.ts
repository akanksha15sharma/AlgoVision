import * as THREE from 'three';
/** Reuse curve control points and a fixed GPU buffer; stable edges do no geometry work. */
export function createPointerGeometry(self: boolean, reverse: boolean, wrap: boolean) {
    const positions = new Float32Array(63), geometry = new THREE.BufferGeometry(), attribute = new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('position', attribute);
    const points = Array.from({ length: self ? 4 : 3 }, () => new THREE.Vector3()), curve = new THREE.CatmullRomCurve3(points), start = new THREE.Vector3(), end = new THREE.Vector3(), direction = new THREE.Vector3(), sample = new THREE.Vector3(), tangent = new THREE.Vector3(), lastA = new THREE.Vector3(Infinity, 0, 0), lastB = new THREE.Vector3(Infinity, 0, 0), tip = new THREE.Vector3(), rotation = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    function update(a: THREE.Vector3, b: THREE.Vector3) {
        if (a.equals(lastA) && b.equals(lastB))
            return false;
        lastA.copy(a);
        lastB.copy(b);
        start.copy(a);
        end.copy(b);
        direction.copy(b).sub(a).normalize();
        start.addScaledVector(direction, .57);
        end.addScaledVector(direction, -.62);
        start.y += reverse ? -.21 : .21;
        end.y += reverse ? -.21 : .21;
        if (self) {
            points[0].set(.5, 0, 0).add(start);
            points[1].set(1, 0, -1).add(start);
            points[2].set(-1, 0, -1).add(end);
            points[3].set(-.5, 0, 0).add(end);
        }
        else {
            points[0].copy(start);
            points[1].copy(start).lerp(end, .5);
            points[1].y += wrap ? .9 : .12;
            points[1].z += reverse ? -.17 : .17;
            points[2].copy(end);
        }
        for (let i = 0; i <= 20; i++) {
            curve.getPoint(i / 20, sample);
            sample.toArray(positions, i * 3);
        }
        attribute.needsUpdate = true;
        geometry.computeBoundingSphere();
        curve.getPoint(1, tip);
        curve.getTangent(1, tangent);
        rotation.setFromUnitVectors(up, tangent.normalize());
        return true;
    }
    return { geometry, update, tip, rotation };
}
