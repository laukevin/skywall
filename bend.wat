(module
  (memory (export "memory") 1)
  ;; sin(x) over 0..pi/2 only. Horner form through x^15.
  (func $sin (param $x f64) (result f64)
    (local $q f64)
    (local.set $q (f64.mul (local.get $x) (local.get $x)))
    f64.const -7.647163731819816e-13
    local.get $q f64.mul f64.const 1.6059043836821613e-10 f64.add
    local.get $q f64.mul f64.const -2.505210838544172e-8 f64.add
    local.get $q f64.mul f64.const 2.7557319223985893e-6 f64.add
    local.get $q f64.mul f64.const -1.984126984126984e-4 f64.add
    local.get $q f64.mul f64.const 8.333333333333333e-3 f64.add
    local.get $q f64.mul f64.const -0.16666666666666666 f64.add
    local.get $q f64.mul f64.const 1 f64.add
    local.get $x f64.mul)
  ;; In-place transform of packed xyz vertices. The radius of each vertex
  ;; is the centerline radius minus the signed lateral displacement.
  (func (export "bend") (param $bytes i32) (param $base f64) (param $dir f64)
        (param $r f64) (param $ox f64) (param $oz f64) (param $ca f64) (param $sa f64)
    (local $i i32) (local $s f64) (local $a f64) (local $radius f64)
    (local $x f64) (local $z f64)
    (if (i32.eqz (local.get $bytes)) (then return))
    (loop $vertices
      (local.set $s (f64.sub (local.get $base) (f64.promote_f32 (f32.load offset=8 (local.get $i)))))
      (local.set $a (f64.div (f64.max (f64.const 0) (f64.min (f64.const 28) (local.get $s))) (local.get $r)))
      (local.set $radius (f64.sub (local.get $r)
        (f64.mul (local.get $dir) (f64.promote_f32 (f32.load (local.get $i))))))
      (local.set $x (f64.sub (f64.add (f64.sub (local.get $r) (local.get $ox))
          (f64.max (f64.const 0) (f64.sub (local.get $s) (f64.const 28))))
          (f64.mul (local.get $radius) (call $sin (f64.sub (f64.const 1.5707963267948966) (local.get $a))))))
      (local.set $z (f64.add (f64.sub (f64.min (f64.const 0) (local.get $s)) (local.get $oz))
          (f64.mul (local.get $radius) (call $sin (local.get $a)))))
      (f32.store (local.get $i) (f32.demote_f64 (f64.mul (local.get $dir)
        (f64.sub (f64.mul (local.get $x) (local.get $ca)) (f64.mul (local.get $z) (local.get $sa))))))
      (f32.store offset=8 (local.get $i) (f32.demote_f64 (f64.neg
        (f64.add (f64.mul (local.get $z) (local.get $ca)) (f64.mul (local.get $x) (local.get $sa))))))
      (br_if $vertices (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 12))) (local.get $bytes))))))
