-- Plastic Patrol. Model of one activation before the next turn refresh.
import Std
inductive Order where | march | volley | special deriving DecidableEq
structure UnitTurn where
  ap : Nat
  fired : Bool
  used : Bool
def legal (u : UnitTurn) (o : Order) : Prop :=
  0 < u.ap ∧ (o ≠ .march → u.fired = false) ∧ (o = .special → u.used = false)
def act (u : UnitTurn) (o : Order) : UnitTurn :=
  ⟨u.ap - 1, u.fired || decide (o ≠ .march), u.used || decide (o = .special)⟩
theorem costsOne (u : UnitTurn) (o : Order) (h : legal u o) :
  (act u o).ap + 1 = u.ap := by
  have := h.1
  simp [act]
  omega
theorem twoOnly (u : UnitTurn) (a b c : Order) (h : u.ap ≤ 2) :
    ¬ legal (act (act u a) b) c := by
  intro hc
  have := hc.1
  simp [act] at this
  omega
theorem oneAttack (u : UnitTurn) (a b : Order) (ha : a ≠ .march) (hb : b ≠ .march) :
    ¬ legal (act u a) b := by
  intro h
  have := h.2.1 hb
  simp [act,ha] at this
-- A bit in the objective ledger can never be lost inside one campaign.
def capture (ledger bit : Nat) := ledger ||| (1 <<< bit)
theorem permanent (ledger bit : Nat) : (capture ledger bit).testBit bit = true := by
  simp [capture, Nat.testBit_or, Nat.testBit_shiftLeft]
theorem once (ledger bit : Nat) :
    capture (capture ledger bit) bit = capture ledger bit := by
  simp [capture, Nat.or_assoc]

