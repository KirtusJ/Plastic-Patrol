-- The old fixed ring is retained for already-armed saves.
-- This file formalizes the new shell adjustment and the station latch.
import Std
namespace NightMail

def shell (power d : Nat) : Nat :=
 if d > 2 then 0 else if d = 0 then power else power - 3

def incoming (power d : Nat) (glance : Bool) :=
 shell (if d = 2 ∧ glance then power - 2 else power) d

theorem unchanged (p d : Nat) : incoming p d false = shell p d := by
 simp [incoming]

theorem direct (p : Nat) : incoming p 0 true = p := by
 simp [incoming,shell]

theorem side (p : Nat) : incoming p 1 true = p - 3 := by
 simp [incoming,shell]

theorem glancing (p : Nat) : incoming p 2 true = p - 5 := by
 simp [incoming,shell]
 <;> omega

theorem outside (p d : Nat) (safe : 2 < d) :
 incoming p d true = 0 := by
 simp [incoming,shell,safe]

theorem safer_corner (p : Nat) (full : 5 ≤ p) :
 incoming p 2 true + 2 = incoming p 1 true := by
 rw [glancing,side]
 omega

def ready (latched touched occupied : Bool) :=
 (latched || touched) && !occupied

theorem occupied_stop (a b : Bool) : ready a b true = false := by
 simp [ready]
theorem resume (b : Bool) : ready true b false = true := by
 simp [ready]

-- Bounded board indexing. Legacy separation packs each squared distance
-- into eight bits, so the far columns require a wider arithmetic path.
theorem index19 (i j : Nat) (x : i < 19) (y : j < 7) :
 j * 19 + i < 133 := by omega
theorem corner : 18 * 18 + 6 * 6 = 360 := rfl

end NightMail
