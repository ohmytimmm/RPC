![RPC Pulse — kiểm tra Chain ID, số block và độ trễ](banner.png)

[English](README.md) · **Tiếng Việt**

Khi ví chưa cập nhật số dư hoặc ứng dụng cứ tải mãi, bạn có thể kiểm tra địa chỉ RPC mà ứng dụng đang dùng. RPC Pulse cho biết máy chủ trả về mạng nào, đọc được đến block nào và mất bao lâu để phản hồi. Bạn có thể dùng công cụ mà không cần kết nối ví, cài thêm phần mềm hay nhập API key.

## Bắt đầu

1. Trên GitHub, chọn **Code → Download ZIP** rồi giải nén. Mở **index.html** trong trình duyệt. Giữ các tệp đã giải nén trong cùng thư mục.
2. Chọn **VI** và lọc mạng **Pharos** để so sánh ba nhà cung cấp. Nhấn **Xem thử** nếu muốn xem dữ liệu minh họa hoặc **Kiểm tra** để đo trực tiếp từ máy của bạn.
3. Nhấn mũi tên ở cuối dòng để xem Chain ID trả về, từng lần đo và cách xử lý lỗi. Nút cạnh địa chỉ dùng để sao chép URL. Nhấn **Tải JSON** để lưu báo cáo.

Bạn có thể chọn **Thêm RPC** rồi nhập URL HTTPS công khai mà bạn tin cậy. Chọn đúng mạng muốn kiểm tra. Mỗi tab có thể thêm tối đa ba địa chỉ. Mở dòng chi tiết để gỡ địa chỉ. Hãy tải báo cáo trước khi chuyển bộ lọc vì kết quả cũ sẽ được xóa.

## Đọc kết quả

- Công cụ gọi [eth_chainId](https://eips.ethereum.org/EIPS/eip-695) để đối chiếu mạng. Nếu Chain ID khác với ID dự kiến, công cụ dừng kiểm tra địa chỉ đó.
- Nếu đúng mạng, công cụ gọi [eth_blockNumber](https://ethereum.org/vi/developers/docs/apis/json-rpc/#eth_blocknumber) ba lần liên tiếp. Bảng hiển thị số block của lần đọc thành công gần nhất và **độ trễ trung vị** của ba lần đọc. Ví dụ, nếu đo được 90, 430 và 100 ms thì trung vị là 100 ms.
- Mỗi yêu cầu có tối đa 5 giây để phản hồi. Công cụ kiểm tra tối đa ba địa chỉ cùng lúc. Nếu gặp lỗi, công cụ dừng đo địa chỉ đó và để trống độ trễ trung vị. Thanh đầy tương ứng với 500 ms trở lên. Công cụ không tự đo lại.
- Kết quả **Đạt** cho biết Chain ID khớp và ba lần đọc đều trả về dữ liệu hợp lệ. Máy chủ vẫn có thể chậm đồng bộ hoặc trả sai thông tin. Chỉ so sánh số block trên cùng mạng. Thời điểm đo có thể khiến các kết quả lệch nhau vài block.

## Các mạng chính có sẵn

| Mạng | Chain ID | Địa chỉ RPC công khai | Tham khảo |
| --- | ---: | --- | --- |
| Pharos | 1672 | `rpc.pharos.xyz`, `pharos.drpc.org`, `infra.originstake.com/pharos/evm` | [ChainList](https://chainlist.org/chain/1672) |
| Monad | 143 | `rpc.monad.xyz` | [Monad Developers](https://github.com/monad-developers) |
| Ethereum | 1 | `ethereum-rpc.publicnode.com` | [PublicNode](https://ethereum.publicnode.com/) |
| Base | 8453 | `mainnet.base.org` | [Base](https://docs.base.org/base-chain/api-reference/ethereum-json-rpc-api/eth_chainId) |
| BNB Chain | 56 | `bsc-dataseed.bnbchain.org` | [BNB Chain](https://docs.bnbchain.org/bnb-smart-chain/developers/json_rpc/json-rpc-endpoint/) |

Nhà cung cấp có thể đổi địa chỉ, giới hạn lượt gọi hoặc chặn yêu cầu từ trình duyệt. Hãy đối chiếu với tài liệu hiện hành của từng bên. Đây là công cụ độc lập dành cho cộng đồng.

## Xử lý lỗi

| Kết quả | Cách xử lý |
| --- | --- |
| Sai mạng | Mở chi tiết và đối chiếu ID trả về với ID dự kiến. Kiểm tra lại URL trước khi sử dụng. |
| Lỗi kết nối | Kiểm tra mạng và thử bản Node.js bên dưới. Trình duyệt có thể chặn phản hồi do CORS, nhất là khi mở tệp từ máy. |
| Quá hạn hoặc giới hạn | Chờ một lúc rồi đo lại. Có thể thử một nhà cung cấp khác trên cùng mạng. |
| Bị từ chối hoặc lỗi HTTP | Kiểm tra xem URL có cho phép truy cập công khai và chấp nhận yêu cầu POST hay không. |
| Sai dữ liệu hoặc lỗi RPC | Kiểm tra đường dẫn và xác nhận máy chủ hỗ trợ cả hai phương thức JSON-RPC nêu trên. |

### Dùng dòng lệnh nếu cần

Với Node.js 22 trở lên, mở Terminal hoặc PowerShell trong thư mục vừa giải nén. Bản dòng lệnh dùng chung mã đo với giao diện và không cần cài thêm thư viện.

```sh
node check.cjs pharos
node check.cjs all --json
node check.cjs --help
node --test rpc.test.cjs
```

Mặc định công cụ đo Pharos. Bạn cũng có thể chọn `monad`, `ethereum`, `base` hoặc `bnb`. Mã thoát `0` nghĩa là tất cả đều đạt, `1` là có ít nhất một địa chỉ chưa đạt và `2` là lệnh sai hoặc chương trình gặp lỗi. Bộ kiểm thử dùng phản hồi giả lập và chạy được khi ngoại tuyến.

## Khi chia sẻ báo cáo

Khi mod hỏi địa chỉ RPC nào gặp lỗi, bạn có thể gửi một tin nhắn ngắn bằng tiếng Việt hoặc tiếng Anh.

1. Sau khi kiểm tra, chọn **Báo cáo hỗ trợ**.
2. Chọn ngôn ngữ của tin nhắn. Bạn có thể viết báo cáo tiếng Anh ngay khi đang dùng giao diện tiếng Việt mà không cần đo lại.
3. Xem trước rồi nhấn **Sao chép báo cáo**. Nếu trình duyệt chặn thao tác này, hãy sao chép thủ công phần chữ đã chọn. Dán vào cuộc trò chuyện khi bạn muốn gửi.

Báo cáo nhóm kết quả theo mạng, giữ tên miền của RPC có sẵn, thay địa chỉ tự thêm bằng số thứ tự và bỏ nội dung lỗi gốc. Xem trước và sao chép không gọi lại RPC hay tự gửi tin nhắn. Đây là ví dụ với dữ liệu giả lập.

```text
RPC Pulse · DEMO · Dữ liệu mẫu

Pharos (ID 1672) · 3/3 đạt
• rpc.pharos.xyz · Đạt · 73 ms · #25708344
• pharos.drpc.org · Đạt · 119 ms · #25708344
• infra.originstake.com · Đạt · 185 ms · #25708343
```

### Tải JSON

Báo cáo minh họa có `mode: "DEMO"` và không có thời điểm đo. Báo cáo thực tế có mốc giờ UTC. Chain ID và số block được ghi dưới dạng chuỗi số thập phân để giữ độ chính xác. Báo cáo ẩn URL tự thêm và nội dung lỗi gốc từ nhà cung cấp. Hãy xem lại trước khi chia sẻ.

Nhà cung cấp RPC có thể thấy địa chỉ IP của bạn. Công cụ không dùng dịch vụ phân tích truy cập và không lưu các URL tự thêm sau khi tải lại trang. Chỉ dùng URL công khai mà bạn tin cậy. Không nhập khóa riêng, cụm từ khôi phục hay API key. Công cụ chỉ kiểm tra định dạng URL. Không dùng mã này làm máy chủ trung gian nhận URL từ người lạ.

## Đóng góp

Nếu muốn thêm mạng, hãy cập nhật `networks` trong **rpc.js**, biểu tượng và dữ liệu mẫu trong **app.js** cùng bảng mạng ở cả hai bản README. Gửi kèm nguồn cho Chain ID và URL. Chạy bộ kiểm thử và xem lại giao diện ở cả hai ngôn ngữ. Khi báo lỗi, hãy ghi rõ mạng, phiên bản trình duyệt hoặc Node.js, kết quả và các bước để tái hiện lỗi. Nhớ xóa thông tin riêng tư trước khi đăng.

[Giấy phép MIT](LICENSE)
