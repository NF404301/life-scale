const db = wx.cloud.database();
const _ = db.command;

function now() {
  return db.serverDate();
}

async function getProfile() {
  const result = await db.collection("users").limit(1).get();
  return result.data[0] || null;
}

async function saveProfile(profile) {
  const current = await getProfile();
  const payload = {
    nickName: profile.nickName || "",
    birthday: profile.birthday || "",
    signature: profile.signature || "",
    updatedAt: now()
  };

  if (current) {
    await db.collection("users").doc(current._id).update({ data: payload });
    return { ...current, ...payload };
  }

  const created = {
    ...payload,
    createdAt: now()
  };
  const result = await db.collection("users").add({ data: created });
  return { _id: result._id, ...created };
}

async function listMoments(filters = {}) {
  let query = db.collection("moments");

  if (filters.year) {
    query = query.where({
      date: _.gte(`${filters.year}-01-01`).and(_.lte(`${filters.year}-12-31`))
    });
  }

  if (filters.keyword) {
    query = query.where({
      title: db.RegExp({
        regexp: filters.keyword,
        options: "i"
      })
    });
  }

  const result = await query.orderBy("date", "desc").orderBy("createdAt", "desc").get();
  return result.data;
}

async function getMoment(id) {
  const result = await db.collection("moments").doc(id).get();
  return result.data;
}

async function createMoment(moment) {
  const result = await db.collection("moments").add({
    data: {
      title: moment.title,
      date: moment.date,
      location: moment.location || "",
      description: moment.description || "",
      tags: moment.tags || [],
      occurrenceName: moment.occurrenceName || "",
      importance: Number(moment.importance || 3),
      isMilestone: Boolean(moment.isMilestone),
      createdAt: now(),
      updatedAt: now()
    }
  });
  return result._id;
}

async function updateMoment(id, moment) {
  await db.collection("moments").doc(id).update({
    data: {
      title: moment.title,
      date: moment.date,
      location: moment.location || "",
      description: moment.description || "",
      tags: moment.tags || [],
      occurrenceName: moment.occurrenceName || "",
      importance: Number(moment.importance || 3),
      isMilestone: Boolean(moment.isMilestone),
      updatedAt: now()
    }
  });
}

async function deleteMoment(id) {
  await db.collection("moments").doc(id).remove();
}

module.exports = {
  createMoment,
  deleteMoment,
  getMoment,
  getProfile,
  listMoments,
  saveProfile,
  updateMoment
};
