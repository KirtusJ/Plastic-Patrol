-- Abstract time and damage rules for Big Red. The JS resolver has independent
-- tests on actual saved boards. These theorems are not compiler correctness.
import Std
namespace Siege
structure Lock where
  i : Nat
  j : Nat
  power : Nat
  deriving DecidableEq

inductive Phase where
 | ready
 | marked (tile : Lock)
 | down
 deriving DecidableEq

def tan (before : Phase) (choice : Option Lock) : Phase × Option Lock :=
 match before, choice with
 | .down, _ => (.down,none)
 | .ready, none => (.ready,none)
 | .ready, some q => (.marked q,none)
 | .marked q, _ => (.ready,some q)

def green (p : Phase) (killed : Bool) := if killed then Phase.down else p
theorem warningFirst (target : Lock) :
 (tan .ready (some target)).2 = none := rfl

theorem fixedAim (target other : Lock) :
 tan (green (.marked target) false) (some other) = (.ready, some target) := rfl

theorem disabled (p : Phase) (next : Option Lock) :
 tan (green p true) next = (.down,none) := rfl

theorem reload (p : Phase) (a b : Option Lock) (kill : Bool)
    (h : (tan p a).2 ≠ none) :
    (tan (green (tan p a).1 kill) b).2 = none := by
 cases p <;> cases a <;> cases b <;> cases kill <;> simp_all [tan,green]

def damage (power d2 : Nat) :=
 if d2 > 2 then 0 else if d2 = 0 then power else power - 3
theorem clear (p d2 : Nat) (h : 2 < d2) : damage p d2 = 0 := by
 simp [damage,h]
theorem fringe (p d2 : Nat) (h : 3 ≤ p) (h1 : 0 < d2) (h2 : d2 ≤ 2) :
 damage p d2 + 3 = damage p 0 := by
 unfold damage
 simp [Nat.not_lt.mpr h2, Nat.ne_of_gt h1]
 omega
theorem neverHeal (hp p d2 : Nat) : hp - damage p d2 ≤ hp := Nat.sub_le _ _

-- Conservative scalar bounds for the two movement windows in the native and Wasm kernels.
theorem offsetRange (k : Nat) (ok : k < 77) :
 (k < 44 ∧ k < 64) ∨ (44 ≤ k ∧ k - 44 < 33) := by omega
theorem transfer (k : Nat) (a : 33 ≤ k) (b : k < 44) :
 (k+11)-44 = k-33 ∧ (k+11)-44 < 11 := by omega
end Siege

