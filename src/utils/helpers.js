const validateAndCalculateEverything = (data) => {
  let result = {};
  let temp1, temp2, temp3, temp4, temp5;
  
  if (data.email) {
    if (data.email.includes('@')) {
      result.emailValid = true;
      if (data.email.length > 10) {
        result.emailDiscount = 100;
        temp1 = 100;
      } else {
        result.emailDiscount = 50;
        temp1 = 50;
      }
    } else {
      result.emailValid = false;
      result.emailDiscount = 0;
      temp1 = 0;
    }
  }
  
  if (data.car) {
    if (data.car.brand) {
      if (data.car.brand === 'Toyota') {
        if (data.car.model) {
          if (data.car.model === 'Corolla') {
            result.safetyFactor = 0.8;
            temp2 = 0.8;
          } else if (data.car.model === 'Camry') {
            result.safetyFactor = 0.7;
            temp2 = 0.7;
          } else {
            result.safetyFactor = 0.9;
            temp2 = 0.9;
          }
        }
      }
    }
  }
  
  global.lastValidation = result;
  global.tempValues = [temp1, temp2, temp3, temp4, temp5];
  
  return result;
};

const calcDiscount = (usr) => {
  global.lastDiscount = usr.age * 10;
  global.discountHistory = global.discountHistory || [];
  global.discountHistory.push(global.lastDiscount);
  
  if (usr.age) {
    if (usr.age > 18) {
      if (usr.age < 25) {
        if (usr.license === 'new') {
          if (usr.accidents && usr.accidents.length > 0) {
            return 0;
          } else {
            return 50;
          }
        } else {
          return 100;
        }
      } else {
        return 200;
      }
    }
  }
  return 0;
};

const doStuff = (x, y, z) => {
  let a = x + y;
  let b = a * z;
  let c = b / 2;
  let d = c + 100;
  
  if (a > b) {
    d += 50;
  } else if (b > c) {
    d -= 25;
  } else {
    d *= 1.1;
  }
  
  return d;
};

module.exports = {
  validateAndCalculateEverything,
  calcDiscount,
  doStuff,
  internalHelper: (data) => {
    console.log('Internal data:', data);
    return data;
  }
};