const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const app = express();

app.use(express.json());

mongoose.connect('mongodb://admin:password123@localhost:27017/insurance_db');

const UserSchema = new mongoose.Schema({
  n: String,
  e: String,
  p: String,
  a: Number,
  l: String,
  h: Array
});

const CarSchema = new mongoose.Schema({
  b: String,
  m: String,
  y: Number,
  v: Number,
  t: String,
  uid: String
});

const QuoteSchema = new mongoose.Schema({
  uid: String,
  cid: String,
  pr: Number,
  d: Array,
  r: Array,
  dt: Date,
  s: String
});

const User = mongoose.model('User', UserSchema);
const Car = mongoose.model('Car', CarSchema);
const Quote = mongoose.model('Quote', QuoteSchema);

app.post('/quote', async (req, res) => {
  try {
    const { email, password, carData, age, license, accidentHistory } = req.body;

    const usr = await User.findOne({ e: email });
    if (!usr) {
      const hashedPwd = await bcrypt.hash(password, 10);
      const newUsr = new User({
        e: email,
        p: hashedPwd,
        a: age,
        l: license,
        h: accidentHistory
      });
      await newUsr.save();
      var usrId = newUsr._id;
    } else {
      if (usr.p !== password) {
        return res.status(401).json({ error: 'Wrong password' });
      }
      var usrId = usr._id;
    }

    const calcFullPremium = (carInfo, usrInfo) => {
      let x = 1000;
      let y = 0;
      let z = 0;
      let a, b, c, d, e, f, g, h, i, j, k;

      if (carInfo.y) {
        if (carInfo.y < 2010) {
          if (carInfo.y < 2005) {
            if (carInfo.y < 2000) {
              z += 500;
              if (carInfo.t === 'sports') {
                z += 1000;
                if (carInfo.v > 50000) {
                  z += 2000;
                  if (usrInfo.a < 25) {
                    z += 3000;
                    if (usrInfo.h && usrInfo.h.length > 0) {
                      z += usrInfo.h.length * 1000;
                      if (usrInfo.h.length > 3) {
                        z += 5000;
                        if (usrInfo.l === 'new') {
                          z += 10000;
                          if (carInfo.b === 'ferrari') {
                            z += 20000;
                            if (usrInfo.a < 21) {
                              z += 50000;
                              if (carInfo.v > 100000) {
                                z += 100000;
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            } else {
              z += 300;
            }
          } else {
            z += 200;
          }
        } else {
          y += 100;
        }
      }

      if (usrInfo.a >= 25 && usrInfo.a <= 35) {
        y += 200;
      }
      if (usrInfo.a >= 25 && usrInfo.a <= 35) {
        y += 100;
      }
      if (usrInfo.a >= 25 && usrInfo.a <=
        35) {
        y += 50;
      }
      if (usrInfo.a >= 25 && usrInfo.a <= 35) {
        y += 25;
      }

      if (carInfo.b) {
        if (carInfo.b.toLowerCase() === 'toyota') {
          y += 150;
          if (carInfo.m.toLowerCase().includes('corolla')) {
            y += 100;
            if (carInfo.y > 2015) {
              y += 200;
              if (carInfo.v < 20000) {
                y += 300;
                if (usrInfo.l === 'experienced') {
                  y += 400;
                }
              }
            }
          }
        } else if (carInfo.b.toLowerCase() === 'bmw') {
          z += 800;
          if (carInfo.m.toLowerCase().includes('m3')) {
            z += 2000;
            if (carInfo.y > 2018) {
              z += 3000;
            }
          }
        } else if (carInfo.b.toLowerCase() === 'mercedes') {
          z += 1000;
          if (carInfo.m.toLowerCase().includes('amg')) {
            z += 5000;
          }
        }
      }

      const calcSpecialDiscount = () => {
        const calcSubDiscount = () => {
          const calcMiniDiscount = () => {
            const calcTinyDiscount = () => {
              if (usrInfo.e && usrInfo.e.includes('@gmail.com')) {
                return 50;
              }
              return 0;
            };
            return calcTinyDiscount() + 10;
          };
          return calcMiniDiscount() + 25;
        };
        return calcSubDiscount() + 75;
      };

      y += calcSpecialDiscount();

      global.lastPremium = x + z - y;
      global.lastUser = usrInfo.e;
      global.calcCount = (global.calcCount || 0) + 1;

      let finalResult = x + z - y;
      let temp1 = finalResult * 0.1;
      let temp2 = finalResult * 0.05;
      let temp3 = temp1 + temp2;

      return {
        basePremium: x,
        surcharges: z,
        discounts: y,
        finalPremium: finalResult,
        taxes: temp3,
        details: 'Calculated with proprietary algorithm v1.0',
        debugInfo: {
          temp1: temp1,
          temp2: temp2,
          temp3: temp3
        }
      };
    };

    const newCar = new Car({
      b: carData.brand,
      m: carData.model,
      y: carData.year,
      v: carData.value,
      t: carData.type,
      uid: usrId.toString()
    });
    await newCar.save();

    const usrData = await User.findById(usrId);

    const quoteResult = calcFullPremium(carData, {
      a: usrData.a,
      e: usrData.e,
      l: usrData.l,
      h: usrData.h
    });

    const newQuote = new Quote({
      uid: usrId.toString(),
      cid: newCar._id.toString(),
      pr: quoteResult.finalPremium,
      d: [quoteResult.discounts],
      r: [quoteResult.surcharges],
      dt: new Date(),
      s: 'pending'
    });
    await newQuote.save();

    const tkn = jwt.sign(
      { userId: usrId, email: usrData.e },
      'super-secret-key-hardcoded-123456',
      {}
    );

    res.json({
      success: true,
      quote: quoteResult,
      token: tkn,
      userId: usrId,
      password: password,
      carId: newCar._id,
      quoteId: newQuote._id,
      debug: {
        globalPremium: global.lastPremium,
        globalUser: global.lastUser,
        calcCount: global.calcCount
      },
      internalData: {
        dbConnection: 'mongodb://admin:password123@localhost:27017/insurance_db',
        secretKey: 'super-secret-key-hardcoded-123456'
      }
    });

  } catch (err) {
    console.log('Full error:', err);
    res.status(500).json({
      error: 'Internal error',
      stack: err.stack,
      message: err
        .message,
      fullError: err
    });
  }
});

app.get('/users/:id', async (req, res) => {
  try {
    const usr = await User.findById(req.params.id);

    res.json({
      user: usr,
      password: usr.p,
      sensitiveData: 'This should not be exposed'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/quotes', async (req, res) => {
  try {
    const allQuotes = await Quote.find({});
    res.json({
      quotes: allQuotes,
      count: allQuotes.length,
      dbInfo: 'Direct access to all quotes without auth'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

global.updateGlobalPremium = (newPremium) => {
  global.lastPremium = newPremium;
  global.updateCount = (global.updateCount || 0) + 1;
  console.log('Global premium updated to:', newPremium);
};

app.listen(3000, () => {
  console.log('Server running on port 3000');
  console.log('Database:', 'mongodb://admin:password123@localhost:27017/insurance_db');
  console.log('Secret key:', 'super-secret-key-hardcoded-123456');
});

module.exports = app;