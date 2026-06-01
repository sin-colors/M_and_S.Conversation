import mongoose from "mongoose";

const pendingAuthSchema = new mongoose.Schema({
  // ユーザーを特定するための識別子（usernameなど）
  identifier: { type: String, required: true },
  challenge: { type: String, required: true },
  // 他に保存したい一時的なデータ（genderなど）
  tempData: { type: Object },
  // 作成から5分後に自動消滅する設定（TTLインデックス）
  createdAt: { type: Date, default: Date.now, expires: 300 },
});

const PendingAuth = mongoose.model("PendingAuth", pendingAuthSchema);
export default PendingAuth;
