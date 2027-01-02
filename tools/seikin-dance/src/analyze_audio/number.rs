use num_traits::ToPrimitive;

pub fn real(value: usize) -> f64 {
    value.to_f64().expect("整数は f64 に変わる")
}

pub fn whole(value: f64) -> usize {
    value.to_usize().expect("0 以上の有限な値だけを渡す")
}
