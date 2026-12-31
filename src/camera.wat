;; Heliograph browser backend. The first three pages of 2048 bytes each
;; contain P64 data. Each byte contains a successor in bits 3..5 and an
;; emission in bit 6. No native machine code crosses the browser boundary.
(module
 (memory (export "memory") 1 1)
 ;; TABLES
 ;; GATES
 (func $cell (export "field") (param $base i32)(param $state i32)(param $b i32)(result i32)
  ;; Read one byte from a checked little endian P64 row.
  (i32.shr_u
   (i32.load8_u (i32.add (local.get $base)
     (i32.or (i32.shl (i32.and (local.get $b) (i32.const 255)) (i32.const 3))
             (i32.and (local.get $state) (i32.const 7)))))
   (i32.const 3)))
 (func (export "fold") (param $table i32)(param $p i32)(param $len i32)(param $s i32)(result i64)
  (local $x i32)(local $n i32)
  (block $exit
   (loop $go
    (br_if $exit (i32.eqz (local.get $len)))
    (local.set $x (call $cell (local.get $table) (local.get $s) (i32.load8_u (local.get $p))))
    (local.set $s (i32.and (local.get $x) (i32.const 7)))
    (local.set $n (i32.add (local.get $n) (i32.shr_u (local.get $x) (i32.const 3))))
    (local.set $p (i32.add (local.get $p) (i32.const 1)))
    (local.set $len (i32.sub (local.get $len) (i32.const 1)))
    br $go))
  (i64.or (i64.shl (i64.extend_i32_u (local.get $s)) (i64.const 32)) (i64.extend_i32_u (local.get $n))))
 ;; Batched projection for the orthographic board. In local run memory, each
 ;; 32-byte record contains center xyz, conservative radius, model scale,
 ;; a spare float, previous level and a result word. No allocations.
 (func (export "classify") (param $count i32)
  (param $a f32)(param $b f32)(param $c f32)(param $d f32)(param $e f32)
  (param $fx f32)(param $fy f32)(param $fz f32)
  (param $w f32)(param $h f32)(param $pixel f32)
  (result i32)
  (local $p i32)(local $end i32)(local $n i32)
  (local $x f32)(local $y f32)(local $z f32)(local $r f32)
  (local $xx f32)(local $yy f32)(local $column i32)(local $code i32)
  (local.set $p (i32.const 8192))
  (local.set $end (i32.add (local.get $p) (i32.shl (local.get $count) (i32.const 5))))
  (block $done
   (loop $objects
    (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
    (local.set $x (f32.sub (f32.load (local.get $p)) (local.get $fx)))
    (local.set $y (f32.sub (f32.load offset=4 (local.get $p)) (local.get $fy)))
    (local.set $z (f32.sub (f32.load offset=8 (local.get $p)) (local.get $fz)))
    (local.set $r (f32.load offset=12 (local.get $p)))
    (local.set $xx (f32.abs (f32.add (f32.mul (local.get $x) (local.get $a)) (f32.mul (local.get $y) (local.get $b)))))
    (local.set $yy (f32.abs (f32.add (f32.mul (local.get $z) (local.get $e))
     (f32.add (f32.mul (local.get $x) (local.get $c)) (f32.mul (local.get $y) (local.get $d))))))
    (local.set $column
     (select (i32.const 255)
      (i32.trunc_sat_f32_u (f32.min (f32.const 254)
       (f32.mul (f32.load offset=16 (local.get $p)) (local.get $pixel))))
      (i32.or
       (f32.gt (local.get $xx) (f32.add (local.get $r) (local.get $w)))
       (f32.gt (local.get $yy) (f32.add (local.get $r) (local.get $h))))))
    (local.set $code (call $cell (i32.const 4096) (i32.load offset=24 (local.get $p)) (local.get $column)))
    (i32.store offset=28 (local.get $p) (local.get $code))
    (local.set $n (i32.add (local.get $n) (i32.shr_u (local.get $code) (i32.const 3))))
    (local.set $p (i32.add (local.get $p) (i32.const 32)))
    br $objects))
  local.get $n)
)

