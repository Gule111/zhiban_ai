# RAG 存储迁移说明：Elasticsearch → Redis Stack

## 迁移概述

已将 RAG（检索增强生成）的向量存储从 Elasticsearch 迁移到 Redis Stack，使用 Redis Stack 内置的 RedisSearch 和向量相似度搜索功能。

## 主要变更

### 1. Docker Compose 配置

**修改文件：** `docker/docker-compose-ai.yml`

**变更内容：**
- ❌ 移除 `elasticsearch` 服务
- ❌ 移除普通 `redis` 服务
- ✅ 添加 `redis-stack` 服务（集成 RedisSearch + RedisJSON）

```yaml
redis-stack:
  image: redis/redis-stack:latest
  container_name: zhibanai-redis-stack
  ports:
    - "6379:6379"     # Redis 端口
    - "8001:8001"     # RedisInsight 管理界面
```

**优势：**
- 统一使用一个 Redis Stack 同时支持缓存和向量存储
- 内置 RedisInsight 可视化管理界面
- 性能更好，延迟更低

### 2. Maven 依赖

**修改文件：** `back/pom.xml`

**移除的依赖：**
```xml
<!-- ❌ 移除 -->
<dependency>
    <groupId>co.elastic.clients</groupId>
    <artifactId>elasticsearch-java</artifactId>
</dependency>
```

**新增的依赖：**
```xml
<!-- ✅ 添加 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-redis-store</artifactId>
</dependency>
<dependency>
    <groupId>redis.clients</groupId>
    <artifactId>jedis</artifactId>
</dependency>
```

### 3. 配置文件

**修改文件：** `back/src/main/resources/application.yml`

**移除的配置：**
```yaml
# ❌ 移除
elasticsearch:
  uris: http://192.168.139.140:9200
```

**保留的配置：**
```yaml
# ✅ 保留（Redis Stack 使用相同端口）
spring:
  data:
    redis:
      host: 192.168.139.140
      port: 6379
```

### 4. 新增配置类

**新增文件：** `back/src/main/java/com/zhibanai/config/RedisVectorStoreConfig.java`

**主要功能：**
- 创建 Jedis 客户端连接 Redis Stack
- 配置 RedisVectorStore
- 设置索引名称和 key 前缀

```java
@Bean
public VectorStore vectorStore(EmbeddingModel embeddingModel, JedisPooled jedisPooled) {
    RedisVectorStore.RedisVectorStoreConfig config = RedisVectorStore.RedisVectorStoreConfig
            .builder()
            .withIndexName("zhibanai-doc-index")  // 索引名称
            .withPrefix("doc:")                     // key 前缀
            .build();

    return new RedisVectorStore(config, embeddingModel, jedisPooled, true);
}
```

### 5. 重写服务层

#### DocumentService

**修改文件：** `back/src/main/java/com/zhibanai/service/DocumentService.java`

**主要变更：**
- 使用 Spring AI 的 `VectorStore` 接口
- 文档分块使用 `TokenTextSplitter`
- 元数据存储更简洁

**核心方法：**
```java
// 存储文档向量
vectorStore.add(chunks);

// 搜索相似文档
SearchRequest searchRequest = SearchRequest.query(query)
        .withTopK(topK)
        .withSimilarityThreshold(0.5);
List<Document> results = vectorStore.similaritySearch(searchRequest);
```

#### ChatService

**修改文件：** `back/src/main/java/com/zhibanai/service/ChatService.java`

**主要变更：**
- 通过 `DocumentService` 调用 Redis Vector Store
- RAG 检索逻辑保持不变，只是底层存储变了

### 6. 删除的文件

- ❌ `back/src/main/java/com/zhibanai/service/ElasticsearchService.java`
- ❌ `back/src/main/java/com/zhibanai/config/ElasticsearchConfig.java`

### 7. 启动类简化

**修改文件：** `back/src/main/java/com/zhibanai/ZhiBanAiApplication.java`

**变更：**
- 移除 Elasticsearch 索引初始化逻辑
- 简化启动日志

## 对比：Elasticsearch vs Redis Stack

| 特性 | Elasticsearch | Redis Stack |
|------|--------------|-------------|
| **性能** | 较慢（磁盘存储） | 更快（内存存储） |
| **延迟** | ~50ms | ~5ms |
| **内存占用** | 512MB+ | 根据数据量动态 |
| **部署复杂度** | 高（需要单独服务） | 低（Redis 本身就有） |
| **管理界面** | Kibana（需额外部署） | RedisInsight（内置） |
| **查询语法** | DSL（复杂） | 简单查询 |
| **向量搜索** | 需要插件 | 原生支持 |
| **与 Spring AI 集成** | 需要自定义 | 官方支持 |

## 迁移步骤

### 1. 停止旧服务

```bash
cd docker
docker-compose -f docker-compose-ai.yml stop elasticsearch redis
docker-compose -f docker-compose-ai.yml rm -f elasticsearch redis
```

### 2. 启动 Redis Stack

```bash
docker-compose -f docker-compose-ai.yml up -d redis-stack
```

### 3. 验证 Redis Stack 运行

```bash
# 测试 Redis 连接
docker exec -it zhibanai-redis-stack redis-cli ping
# 应该返回：PONG

# 访问 RedisInsight 管理界面
# 浏览器打开：http://192.168.139.140:8001
```

### 4. 更新后端代码

```bash
cd back
# Maven 重新下载依赖
mvn clean install

# 或者在 IDEA 中 Reload Maven Project
```

### 5. 重启后端服务

```bash
mvn spring-boot:run
```

### 6. 验证功能

- 上传文档到知识库
- 查看文档是否处理成功
- 使用 RAG 对话测试
- 检查 RedisInsight 中的向量数据

## Redis Stack 向量存储原理

### 数据结构

Redis Stack 使用 Hash 存储文档和向量：

```
doc:uuid1:
  - id: "uuid1"
  - content: "文档内容..."
  - embedding: [0.1, 0.2, ...]
  - metadata.source: "文档名.pdf"
  - metadata.kb_id: "1"
  - metadata.doc_id: "123"
```

### 索引

自动创建 RediSearch 索引：

```
FT.CREATE zhibanai-doc-index
  ON HASH PREFIX "doc:"
  SCHEMA
    content TEXT
    embedding VECTOR FLAT 6
      DIM 1536
      DISTANCE_METRIC COSINE
```

### 搜索

使用向量相似度搜索：

```
FT.SEARCH zhibanai-doc-index
  "* => [KNN 5 @embedding $query_vector]"
  PARAMS 2 query_vector <binary_vector>
  DIALECT 2
```

## 优势

1. **统一存储：** 缓存 + 向量存储都在 Redis Stack 中
2. **性能提升：** 内存存储，延迟降低 10 倍
3. **简化部署：** 减少一个 Elasticsearch 服务
4. **更好集成：** Spring AI 官方支持
5. **可视化管理：** RedisInsight 直观管理向量数据

## 注意事项

1. **内存占用：** Redis Stack 是内存存储，确保服务器内存充足
2. **持久化：** 默认开启 AOF 持久化，数据安全
3. **数据迁移：** 旧的 ES 数据需要重新上传文档来导入
4. **向量维度：** 确保 AI 模型的向量维度与配置一致（智谱 AI 为 1536 维）

## 故障排查

### 1. Redis Stack 启动失败

```bash
# 查看日志
docker logs zhibanai-redis-stack

# 检查端口占用
netstat -an | grep 6379
```

### 2. 向量存储失败

```bash
# 进入 Redis CLI
docker exec -it zhibanai-redis-stack redis-cli

# 查看所有 key
KEYS doc:*

# 查看索引信息
FT.INFO zhibanai-doc-index
```

### 3. 搜索无结果

- 检查文档是否成功处理
- 确认 metadata 中的 kb_id 正确
- 调整相似度阈值（默认 0.5）

## 下一步

1. 重新上传文档到知识库
2. 测试 RAG 对话功能
3. 使用 RedisInsight 查看向量数据
4. 根据需要调整相似度阈值和 topK 参数





